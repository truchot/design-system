import { Extension } from '@tiptap/core';

/**
 * Listes d'un seul niveau : l'e-mail n'a pas de liste imbriquée (une liste
 * imbriquée collée est ramenée à ses éléments à l'enregistrement). Tab ne
 * renfonce donc pas un élément dans le précédent, comme le ferait l'élément de
 * liste de TipTap : l'éditeur montrerait un niveau que l'e-mail n'aurait pas.
 *
 * Tab n'est retenu que là où il aurait renfoncé ; ailleurs, il garde son rôle
 * et fait passer au champ suivant.
 */
export const FlatLists = Extension.create({
  name: 'flatLists',

  // Au-dessus de l'élément de liste (priorité 100), pour passer avant lui.
  priority: 200,

  addKeyboardShortcuts() {
    return {
      Tab: () => this.editor.isActive('listItem') && this.editor.can().sinkListItem('listItem'),
    };
  },
});
