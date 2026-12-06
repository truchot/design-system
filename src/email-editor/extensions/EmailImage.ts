import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';
import { Node, mergeAttributes } from '@tiptap/core';

/**
 * Bloc image d'un e-mail.
 *
 * Nœud maison plutôt que `@tiptap/extension-image`, non installé : le jeu
 * d'attributs est verrouillé à `src` et `alt`, et le lockfile ne bouge pas pour
 * ça.
 *
 * Aucune condition sur la `src` n'est posée ici : le normalisateur du domaine
 * est le seul juge du protocole, et il tourne côté serveur à chaque
 * enregistrement.
 */
export const EmailImage = Node.create({
  name: EMAIL_EDITOR_NODE.image,

  group: 'block',

  atom: true,

  draggable: true,

  addAttributes() {
    return {
      src: { default: '' },
      alt: { default: '' },
    };
  },

  parseHTML() {
    return [{ tag: 'img[src]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'img',
      mergeAttributes(HTMLAttributes, {
        class: 'my-4 max-w-full h-auto rounded-md',
      }),
    ];
  },
});
