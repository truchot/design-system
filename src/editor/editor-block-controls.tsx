"use client"

import * as React from "react"
import type { Editor } from "@tiptap/core"

import { BLOCK_SHORTCUTS } from "./block-actions"
import { BlockActionsMenu, BlockMover } from "./block-toolbar"

/**
 * Rend à nouveau le composant à chaque transaction de l'éditeur : déplacement
 * du curseur comme frappe, pour que la barre reflète la position courante.
 */
export function useEditorRevision(editor: Editor | null): void {
  const [, bump] = React.useReducer((count: number) => count + 1, 0)

  React.useEffect(() => {
    if (editor === null) return
    editor.on("transaction", bump)
    return () => {
      editor.off("transaction", bump)
    }
  }, [editor])
}

/**
 * Copier ou couper le bloc entier : on le sélectionne comme un tout, puis on
 * laisse le navigateur faire, pour que ProseMirror serialise le bloc avec sa
 * mise en forme. Sans presse-papiers accessible, le texte seul est copié.
 */
function copyBlock(editor: Editor, cut: boolean): void {
  editor.chain().focus().selectBlock().run()
  const done = typeof document.execCommand === "function" && document.execCommand(cut ? "cut" : "copy")
  if (done) return

  const { from, to } = editor.state.selection
  void navigator.clipboard?.writeText(editor.state.doc.textBetween(from, to, "\n"))
  if (cut) editor.chain().focus().deleteBlock().run()
}

/** Flèches qui montent et descendent le bloc courant. L'éditeur doit porter `BlockActions`. */
export function BlockPositionControls({ editor }: { editor: Editor }) {
  useEditorRevision(editor)
  return (
    <BlockMover
      canMoveUp={editor.can().moveBlockUp()}
      canMoveDown={editor.can().moveBlockDown()}
      onMoveUp={() => editor.chain().focus().moveBlockUp().run()}
      onMoveDown={() => editor.chain().focus().moveBlockDown().run()}
      upShortcut={BLOCK_SHORTCUTS.moveUp}
      downShortcut={BLOCK_SHORTCUTS.moveDown}
    />
  )
}

/** Menu ⋮ du bloc courant. L'éditeur doit porter `BlockActions`. */
export function BlockOptionsMenu({ editor }: { editor: Editor }) {
  useEditorRevision(editor)
  return (
    <BlockActionsMenu
      actions={[
        { label: "Copier", shortcut: BLOCK_SHORTCUTS.copy, onSelect: () => copyBlock(editor, false) },
        { label: "Couper", shortcut: BLOCK_SHORTCUTS.cut, onSelect: () => copyBlock(editor, true) },
        {
          label: "Dupliquer",
          shortcut: BLOCK_SHORTCUTS.duplicate,
          disabled: !editor.can().duplicateBlock(),
          onSelect: () => editor.chain().focus().duplicateBlock().run(),
        },
        {
          label: "Insérer avant",
          shortcut: BLOCK_SHORTCUTS.insertBefore,
          disabled: !editor.can().insertBlockBefore(),
          onSelect: () => editor.chain().focus().insertBlockBefore().run(),
        },
        {
          label: "Insérer après",
          shortcut: BLOCK_SHORTCUTS.insertAfter,
          disabled: !editor.can().insertBlockAfter(),
          onSelect: () => editor.chain().focus().insertBlockAfter().run(),
        },
        {
          label: "Supprimer",
          shortcut: BLOCK_SHORTCUTS.remove,
          destructive: true,
          separated: true,
          onSelect: () => editor.chain().focus().deleteBlock().run(),
        },
      ]}
    />
  )
}
