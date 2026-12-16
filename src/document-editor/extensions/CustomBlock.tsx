'use client';

import type { ComponentType, ReactNode } from 'react';
import { Node, mergeAttributes, type AnyExtension } from '@tiptap/core';
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react';
import { cn } from '../../utils';

/**
 * Un bloc que l'application ajoute à l'éditeur de documents : l'éditeur ne
 * sait rien de ce qu'il imprime, il le pose dans la page, le montre tel que
 * `render` le dessine et l'enregistre sous son nom (`{ type: name }`). Il se
 * choisit dans le menu des types de bloc, se déplace, se duplique et se
 * supprime comme les autres.
 */
export interface DocumentCustomBlock {
  /** Le nom du nœud dans le document enregistré : stable, il ne change jamais. */
  name: string;
  /** Son nom dans le menu des types de bloc. */
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** Ce que le bloc montre dans la page, à l'image de ce qu'il imprime. */
  render: () => ReactNode;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    customBlock: {
      /** Insère ce bloc au curseur (à la place d'un paragraphe vide), sélectionné. */
      insertCustomBlock: (name: string) => ReturnType;
    };
  }
}

/** Les noms que l'éditeur garde pour ses propres nœuds : un bloc de l'application ne peut pas les prendre. */
const RESERVED = new Set([
  'doc', 'page', 'pageFooter', 'paragraph', 'text', 'heading', 'bulletList', 'orderedList', 'listItem',
  'blockquote', 'codeBlock', 'hardBreak', 'horizontalRule', 'image', 'signatureBlock', 'templateVariable',
]);

function CustomBlockView({ block, selected }: { block: DocumentCustomBlock; selected: boolean }) {
  return (
    <NodeViewWrapper
      data-type="custom-block"
      data-block={block.name}
      contentEditable={false}
      className={cn('document-custom-block my-2 rounded-sm', selected && 'ring-1 ring-ring ring-offset-2')}
    >
      {block.render()}
    </NodeViewWrapper>
  );
}

/** Le nœud Tiptap d'un bloc de l'application : un atome de bloc, sans attribut. */
export function customBlockNode(block: DocumentCustomBlock): AnyExtension {
  if (RESERVED.has(block.name)) throw new Error(`« ${block.name} » est un nom de bloc réservé par l'éditeur.`);
  return Node.create({
    name: block.name,
    group: 'block',
    atom: true,
    selectable: true,
    draggable: false,

    parseHTML() {
      return [{ tag: `div[data-type="custom-block"][data-block="${block.name}"]` }];
    },

    renderHTML({ HTMLAttributes }) {
      return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'custom-block', 'data-block': block.name })];
    },

    addNodeView() {
      return ReactNodeViewRenderer((props: NodeViewProps) => <CustomBlockView block={block} selected={props.selected} />);
    },
  });
}

/** La commande qui insère un bloc de l'application, partagée par tous ses blocs. */
export const CustomBlockCommands = Node.create({
  name: 'customBlockCommands',
  addCommands() {
    return {
      insertCustomBlock:
        (name) =>
        ({ state, chain }) => {
          if (!state.schema.nodes[name]) return false;
          const { $from } = state.selection;
          const at = $from.before();
          const block = { type: name };
          if ($from.parent.type.name === 'paragraph' && $from.parent.content.size === 0) {
            return chain().insertContentAt({ from: at, to: $from.after() }, block).setNodeSelection(at).run();
          }
          return chain().insertContentAt(at, block).setNodeSelection(at).run();
        },
    };
  },
});
