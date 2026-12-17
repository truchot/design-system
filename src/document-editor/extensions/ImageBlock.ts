import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ImageBlockView } from './ImageBlockView';

export const IMAGE_NODE = 'image';

/** D'où un bloc Image tire son image : une variable image (sa clé), ou l'adresse d'un fichier déposé. */
export type ImageSource = { variable: string } | { src: string };

export interface ImageAttributes {
  variable: string | null;
  src: string | null;
  /** Largeur choisie, en points ; `null` : la taille par défaut. */
  width: number | null;
  /**
   * `'right'` : l'image se pose à droite et le bloc qui la suit (un titre, par
   * exemple) prend la place à sa gauche, sur la même ligne ; `null` : l'image
   * occupe sa ligne, à gauche.
   */
  align: ImageAlign | null;
}

export type ImageAlign = 'right';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    imageBlock: {
      /** Insère un bloc Image vide au curseur (à la place d'un paragraphe vide), sélectionné. */
      insertImageBlock: () => ReturnType;
      /** Change la source du bloc Image sélectionné ; sa largeur reste. */
      setImageSource: (source: ImageSource) => ReturnType;
      /** Pose le bloc Image sélectionné à droite, à côté du bloc suivant (`'right'`), ou sur sa propre ligne (`null`). */
      setImageAlign: (align: ImageAlign | null) => ReturnType;
    };
  }
}

const numberOrNull = (value: string | null): number | null => {
  const parsed = value === null ? Number.NaN : Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

/**
 * Un bloc Image : l'image d'une variable image (un logo, par exemple, que
 * l'application fournit) ou celle d'un fichier déposé, à la largeur que l'auteur
 * règle au coin, proportions gardées. Rien ici ne connaît une variable
 * particulière : l'éditeur reçoit les variables image et leurs adresses.
 */
export const ImageBlock = Node.create({
  name: IMAGE_NODE,
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      variable: { default: null, parseHTML: (element) => element.getAttribute('data-variable') },
      src: { default: null, parseHTML: (element) => element.getAttribute('data-src') },
      width: { default: null, parseHTML: (element) => numberOrNull(element.getAttribute('data-width')) },
      align: { default: null, parseHTML: (element) => (element.getAttribute('data-align') === 'right' ? 'right' : null) },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="image"]' }];
  },

  renderHTML({ HTMLAttributes, node }) {
    const { variable, src, width, align } = node.attrs as ImageAttributes;
    return [
      'div',
      mergeAttributes(
        { 'data-type': 'image' },
        variable ? { 'data-variable': variable } : {},
        src ? { 'data-src': src } : {},
        width ? { 'data-width': String(width) } : {},
        align ? { 'data-align': align } : {},
        HTMLAttributes.class ? { class: HTMLAttributes.class } : {},
      ),
    ];
  },

  addNodeView() {
    // La page est une colonne flex, où un flottant ne marche pas : l'élément qui
    // porte la vue dit son alignement, et la feuille de style de l'éditeur pose
    // l'image à droite par-dessus le bloc suivant, qui lui laisse la place.
    return ReactNodeViewRenderer(ImageBlockView, {
      attrs: ({ node }) => ({ 'data-image-align': node.attrs.align === 'right' ? 'right' : 'line' }),
    });
  },

  addCommands() {
    return {
      insertImageBlock:
        () =>
        ({ state, chain }) => {
          const { $from } = state.selection;
          const block = $from.parent;
          const image = { type: this.name, attrs: { variable: null, src: null, width: null, align: null } };
          if (block.type.name === 'paragraph' && block.content.size === 0) {
            const at = $from.before();
            return chain().insertContentAt({ from: at, to: $from.after() }, image).setNodeSelection(at).run();
          }
          const at = $from.before();
          return chain().insertContentAt(at, image).setNodeSelection(at).run();
        },
      setImageSource:
        (source) =>
        ({ state, commands }) => {
          const { selection } = state;
          if (!('node' in selection) || (selection as { node: { type: { name: string } } }).node.type.name !== this.name) return false;
          return commands.updateAttributes(this.name, 'variable' in source ? { variable: source.variable, src: null } : { variable: null, src: source.src });
        },
      setImageAlign:
        (align) =>
        ({ state, commands }) => {
          const { selection } = state;
          if (!('node' in selection) || (selection as { node: { type: { name: string } } }).node.type.name !== this.name) return false;
          return commands.updateAttributes(this.name, { align });
        },
    };
  },
});
