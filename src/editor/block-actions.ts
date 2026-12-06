import { Extension, type CommandProps } from "@tiptap/core"
import { Fragment, type Node as ProseMirrorNode } from "@tiptap/pm/model"
import { NodeSelection, Selection, TextSelection, type Transaction } from "@tiptap/pm/state"

/**
 * Bloc qui porte la sélection : l'enfant d'un conteneur de blocs (le document,
 * une page, un pied de page) qui contient le curseur.
 */
export interface SelectedBlock {
  node: ProseMirrorNode
  /** Position juste avant le bloc. */
  pos: number
  container: ProseMirrorNode
  /** Rang du bloc dans son conteneur. */
  index: number
}

export interface BlockActionsOptions {
  /**
   * Nœuds dont les enfants sont des blocs que l'on déplace, duplique ou
   * supprime : `doc` pour un e-mail, `page` et `pageFooter` pour un document.
   * Le conteneur le plus proche du curseur l'emporte.
   */
  containers: string[]
}

/** Raccourcis des actions de bloc, en notation ProseMirror, ceux de l'éditeur de WordPress. */
export const BLOCK_SHORTCUTS = {
  copy: "Mod-c",
  cut: "Mod-x",
  duplicate: "Mod-Shift-d",
  insertBefore: "Mod-Alt-t",
  insertAfter: "Mod-Alt-y",
  remove: "Shift-Alt-z",
  moveUp: "Mod-Shift-Alt-t",
  moveDown: "Mod-Shift-Alt-y",
} as const

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    blockActions: {
      moveBlockUp: () => ReturnType
      moveBlockDown: () => ReturnType
      duplicateBlock: () => ReturnType
      insertBlockBefore: () => ReturnType
      insertBlockAfter: () => ReturnType
      deleteBlock: () => ReturnType
      /** Sélectionne le bloc entier, pour qu'un copier ou un couper le prenne tout. */
      selectBlock: () => ReturnType
    }
  }
}

export function selectedBlock(selection: Selection, containers: readonly string[]): SelectedBlock | null {
  const { $from } = selection

  if (selection instanceof NodeSelection && selection.node.isBlock && containers.includes($from.parent.type.name)) {
    return { node: selection.node, pos: selection.from, container: $from.parent, index: $from.index() }
  }

  for (let depth = $from.depth; depth > 0; depth--) {
    if (containers.includes($from.node(depth - 1).type.name)) {
      return { node: $from.node(depth), pos: $from.before(depth), container: $from.node(depth - 1), index: $from.index(depth - 1) }
    }
  }

  return null
}

/**
 * Replace la sélection dans un bloc qui a changé de place : même décalage
 * dans le bloc, ou le bloc entier s'il était sélectionné comme un tout.
 */
function keepSelectionIn(tr: Transaction, previous: Selection, oldPos: number, newPos: number): void {
  if (previous instanceof NodeSelection) {
    tr.setSelection(NodeSelection.create(tr.doc, newPos))
    return
  }
  const shift = newPos - oldPos
  tr.setSelection(TextSelection.create(tr.doc, previous.from + shift, previous.to + shift))
}

function moveBlock(direction: -1 | 1, containers: readonly string[]) {
  return ({ tr, dispatch }: CommandProps): boolean => {
    const block = selectedBlock(tr.selection, containers)
    if (block === null) return false
    const { node, pos, container, index } = block
    const target = index + direction
    if (target < 0 || target >= container.childCount) return false

    const sibling = container.child(target)
    const pair = direction < 0 ? [node, sibling] : [sibling, node]
    const from = Math.min(index, target)
    // Le schéma a le dernier mot : un paragraphe ne passe pas sous le pied de page.
    if (!container.canReplace(from, from + 2, Fragment.from(pair))) return false

    if (dispatch) {
      const selection = tr.selection
      const start = direction < 0 ? pos - sibling.nodeSize : pos
      tr.replaceWith(start, start + node.nodeSize + sibling.nodeSize, pair)
      keepSelectionIn(tr, selection, pos, direction < 0 ? start : start + sibling.nodeSize)
      tr.scrollIntoView()
    }
    return true
  }
}

function insertParagraph(where: "before" | "after", containers: readonly string[]) {
  return ({ tr, state, dispatch }: CommandProps): boolean => {
    const block = selectedBlock(tr.selection, containers)
    const paragraph = state.schema.nodes.paragraph?.createAndFill()
    if (block === null || paragraph == null) return false
    const { node, pos, container, index } = block
    const at = where === "before" ? index : index + 1
    if (!container.canReplace(at, at, Fragment.from(paragraph))) return false

    if (dispatch) {
      const insertAt = where === "before" ? pos : pos + node.nodeSize
      tr.insert(insertAt, paragraph)
      tr.setSelection(TextSelection.create(tr.doc, insertAt + 1))
      tr.scrollIntoView()
    }
    return true
  }
}

/**
 * Actions sur le bloc entier, à la manière de l'éditeur de blocs de WordPress :
 * monter, descendre, dupliquer, insérer un paragraphe avant ou après,
 * supprimer, et les raccourcis clavier qui vont avec.
 *
 * Chaque action passe par le schéma : ce qu'il refuse (sortir d'une page,
 * passer sous le pied de page, vider un conteneur) n'est pas fait, et
 * `editor.can()` le dit à la barre d'outils, qui grise le bouton.
 */
export const BlockActions = Extension.create<BlockActionsOptions>({
  name: "blockActions",

  addOptions() {
    return { containers: ["doc"] }
  },

  addCommands() {
    const { containers } = this.options
    return {
      moveBlockUp: () => moveBlock(-1, containers),
      moveBlockDown: () => moveBlock(1, containers),
      insertBlockBefore: () => insertParagraph("before", containers),
      insertBlockAfter: () => insertParagraph("after", containers),

      duplicateBlock:
        () =>
        ({ tr, dispatch }) => {
          const block = selectedBlock(tr.selection, containers)
          if (block === null) return false
          const { node, pos, container, index } = block
          if (!container.canReplace(index + 1, index + 1, Fragment.from(node))) return false
          if (dispatch) {
            const selection = tr.selection
            tr.insert(pos + node.nodeSize, node.copy(node.content))
            keepSelectionIn(tr, selection, pos, pos + node.nodeSize)
            tr.scrollIntoView()
          }
          return true
        },

      deleteBlock:
        () =>
        ({ tr, state, dispatch }) => {
          const block = selectedBlock(tr.selection, containers)
          if (block === null) return false
          const { node, pos, container, index } = block
          const end = pos + node.nodeSize
          const canEmpty = container.canReplace(index, index + 1, Fragment.empty)
          const paragraph = state.schema.nodes.paragraph?.createAndFill()
          if (!canEmpty && paragraph == null) return false
          if (dispatch) {
            // Le dernier bloc d'un conteneur laisse un paragraphe vide : une page
            // sans bloc n'existe pas.
            if (canEmpty) tr.delete(pos, end)
            else if (paragraph != null) tr.replaceWith(pos, end, paragraph)
            const $pos = tr.doc.resolve(Math.min(pos, tr.doc.content.size))
            tr.setSelection(canEmpty ? Selection.near($pos, -1) : TextSelection.create(tr.doc, pos + 1))
            tr.scrollIntoView()
          }
          return true
        },

      selectBlock:
        () =>
        ({ tr, dispatch }) => {
          const block = selectedBlock(tr.selection, containers)
          if (block === null) return false
          if (dispatch) tr.setSelection(NodeSelection.create(tr.doc, block.pos))
          return true
        },
    }
  },

  addKeyboardShortcuts() {
    // Copier ou couper sans texte sélectionné prend le bloc entier : la
    // sélection change avant que le navigateur ne lance la copie, qu'on lui
    // laisse (`false`).
    const wholeBlockIfEmpty = (): boolean => {
      if (this.editor.state.selection.empty) this.editor.commands.selectBlock()
      return false
    }
    return {
      [BLOCK_SHORTCUTS.copy]: wholeBlockIfEmpty,
      [BLOCK_SHORTCUTS.cut]: wholeBlockIfEmpty,
      [BLOCK_SHORTCUTS.duplicate]: () => this.editor.commands.duplicateBlock(),
      [BLOCK_SHORTCUTS.insertBefore]: () => this.editor.commands.insertBlockBefore(),
      [BLOCK_SHORTCUTS.insertAfter]: () => this.editor.commands.insertBlockAfter(),
      [BLOCK_SHORTCUTS.remove]: () => this.editor.commands.deleteBlock(),
      [BLOCK_SHORTCUTS.moveUp]: () => this.editor.commands.moveBlockUp(),
      [BLOCK_SHORTCUTS.moveDown]: () => this.editor.commands.moveBlockDown(),
    }
  },
})
