import { Extension, Node, mergeAttributes } from '@tiptap/core';
import { TextSelection, type Command } from '@tiptap/pm/state';
import type { Node as PmNode, ResolvedPos } from '@tiptap/pm/model';

/**
 * Custom Document node that only accepts `page` children.
 * Replaces StarterKit's default Document (which accepts `block+`).
 */
export const PageDocument = Node.create({
  name: 'doc',
  topNode: true,
  content: 'page+',
});

/**
 * Page wrapper node — each instance renders as a visual A4 page.
 * CSS in DocumentEditor gives it white background, shadow, and min-height.
 * `isolating: true` prevents backspace from merging adjacent pages.
 */
export const Page = Node.create({
  name: 'page',
  group: 'page',
  content: 'block+ pageFooter',
  defining: true,
  isolating: true,

  parseHTML() {
    return [{ tag: 'div[data-type="page"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'page' }),
      0,
    ];
  },
});

// ─── Explicit page break ──────────────────────────

/** Raccourci du saut de page, comme dans les traitements de texte. */
export const PAGE_BREAK_SHORTCUT = 'Mod-Enter';

interface PageAt {
  /** Profondeur du nœud `page` autour du curseur. */
  depth: number;
  node: PmNode;
  /** Position juste avant la page. */
  position: number;
}

/** La page qui contient le curseur, hors pied de page ; `null` dans le pied de page. */
function pageAround($from: ResolvedPos): PageAt | null {
  for (let depth = $from.depth; depth > 0; depth--) {
    const node = $from.node(depth);
    if (node.type.name === 'pageFooter') return null;
    if (node.type.name === 'page') return { depth, node, position: $from.before(depth) };
  }
  return null;
}

function blocksOf(page: PmNode): PmNode[] {
  const blocks: PmNode[] = [];
  page.forEach((child) => {
    if (child.type.name !== 'pageFooter') blocks.push(child);
  });
  return blocks;
}

/**
 * Coupe la page au curseur : ce qui suit ouvre une nouvelle page, avec le
 * même pied de page. Au milieu d'un paragraphe ou d'un titre, le bloc se
 * coupe en deux ; à la fin d'un bloc, les blocs suivants passent sur la
 * nouvelle page (un paragraphe vide quand il n'y en a pas) ; au début d'un
 * bloc, ce bloc ouvre la nouvelle page.
 */
export const insertPageBreak: Command = (state, dispatch) => {
  const { $from } = state.selection;
  const page = pageAround($from);
  if (page === null) return false;

  const blocks = blocksOf(page.node);
  const footer = page.node.lastChild;
  if (footer === null || footer.type.name !== 'pageFooter') return false;
  const index = $from.index(page.depth);
  const current = blocks[index];
  if (current === undefined) return false;

  let before: PmNode[];
  let after: PmNode[];
  const directTextblock = $from.depth === page.depth + 1 && current.isTextblock;
  const offset = $from.parentOffset;
  if (directTextblock && offset > 0 && offset < current.content.size) {
    before = [...blocks.slice(0, index), current.cut(0, offset)];
    after = [current.cut(offset), ...blocks.slice(index + 1)];
  } else if (directTextblock && offset === 0 && current.content.size > 0) {
    before = blocks.slice(0, index);
    after = blocks.slice(index);
  } else {
    before = blocks.slice(0, index + 1);
    after = blocks.slice(index + 1);
  }

  const paragraph = state.schema.nodes.paragraph;
  if (before.length === 0) before = [paragraph.create()];
  if (after.length === 0) after = [paragraph.create()];

  if (dispatch) {
    const pageType = page.node.type;
    const first = pageType.create(page.node.attrs, [...before, footer]);
    const second = pageType.create(page.node.attrs, [...after, footer.copy(footer.content)]);
    const tr = state.tr.replaceWith(page.position, page.position + page.node.nodeSize, [first, second]);
    // Le curseur se pose au début de la nouvelle page, où l'on continue d'écrire.
    const start = page.position + first.nodeSize + 1;
    tr.setSelection(TextSelection.near(tr.doc.resolve(start)));
    dispatch(tr.scrollIntoView());
  }
  return true;
};

/**
 * Retire le saut de page quand le curseur est tout au début d'une page qui
 * n'est pas la première : son contenu rejoint la page précédente, au-dessus
 * du pied de page de celle-ci.
 */
export const removePageBreak: Command = (state, dispatch) => {
  const { selection } = state;
  if (!selection.empty) return false;
  const { $from } = selection;
  const page = pageAround($from);
  if (page === null) return false;
  // Tout au début : chaque ancêtre est le premier enfant, et le curseur au début du texte.
  if ($from.pos - ($from.depth - page.depth) !== $from.start(page.depth)) return false;

  const pageIndex = $from.index(page.depth - 1);
  if (pageIndex === 0) return false;
  const container = $from.node(page.depth - 1);
  const previous = container.child(pageIndex - 1);
  const previousPosition = page.position - previous.nodeSize;
  const previousFooter = previous.lastChild;
  if (previousFooter === null || previousFooter.type.name !== 'pageFooter') return false;

  if (dispatch) {
    const previousBlocks = blocksOf(previous);
    const merged = previous.type.create(previous.attrs, [
      ...previousBlocks,
      ...blocksOf(page.node),
      previousFooter,
    ]);
    const tr = state.tr.replaceWith(previousPosition, page.position + page.node.nodeSize, merged);
    const joined = previousPosition + 1 + previousBlocks.reduce((size, block) => size + block.nodeSize, 0);
    tr.setSelection(TextSelection.near(tr.doc.resolve(joined + 1)));
    dispatch(tr.scrollIntoView());
  }
  return true;
};

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    pageBreak: {
      /** Coupe la page au curseur. */
      insertPageBreak: () => ReturnType;
    };
  }
}

/**
 * Saut de page explicite : la commande, Ctrl+Entrée (qui prend le pas sur le
 * saut de ligne de StarterKit, toujours au bout de Maj+Entrée) et Retour
 * arrière au début d'une page, qui retire le saut.
 */
export const PageBreakCommands = Extension.create({
  name: 'pageBreak',
  priority: 1000,

  addCommands() {
    return {
      insertPageBreak: () => ({ state, dispatch }) => insertPageBreak(state, dispatch),
    };
  },

  addKeyboardShortcuts() {
    return {
      [PAGE_BREAK_SHORTCUT]: ({ editor }) => editor.commands.insertPageBreak(),
      Backspace: ({ editor }) => removePageBreak(editor.state, editor.view.dispatch),
    };
  },
});
