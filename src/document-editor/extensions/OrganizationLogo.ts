import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { OrganizationLogoView } from './OrganizationLogoView';

export const ORGANIZATION_LOGO_NODE = 'organizationLogo';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    organizationLogo: {
      /** Insère le logo de l'organisme au curseur (à la place d'un paragraphe vide). */
      insertOrganizationLogo: () => ReturnType;
    };
  }
}

/**
 * Le logo de l'organisme qui émet le document. Le modèle ne garde que sa
 * place : l'image est celle déposée dans Paramètres au moment où le document
 * est produit (voir `renderTemplatePdf`). Sans logo déposé, rien ne s'imprime.
 */
export const OrganizationLogo = Node.create({
  name: ORGANIZATION_LOGO_NODE,
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,

  parseHTML() {
    return [{ tag: 'div[data-type="organization-logo"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'organization-logo' })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(OrganizationLogoView);
  },

  addCommands() {
    return {
      insertOrganizationLogo:
        () =>
        ({ state, chain }) => {
          const { $from } = state.selection;
          const block = $from.parent;
          const logo = { type: this.name };
          if (block.type.name === 'paragraph' && block.content.size === 0) {
            return chain().insertContentAt({ from: $from.before(), to: $from.after() }, logo).run();
          }
          return chain().insertContentAt($from.before(), logo).run();
        },
    };
  },
});
