import { InputRule, Node, mergeAttributes } from '@tiptap/core';
import { unknownVariablePillClassName, variablePillClassName } from '../../index';
import type { TemplateVariableData } from '../model/TemplateVariable';

export const TEMPLATE_VARIABLE_NODE = 'templateVariable';

export interface TemplateVariableNodeOptions {
  /** Variables du modèle, lues à chaque rendu : la liste peut arriver après le montage. */
  getVariables: () => readonly TemplateVariableData[];
}

/**
 * Variable d'un modèle de document, en pastille dans le texte : « SIRET de
 * l'organisme » plutôt que `{{org_siret}}`, comme dans l'éditeur d'e-mail.
 *
 * Nœud atomique en ligne : on la pose ou on la retire d'un bloc, on ne la tape
 * pas lettre à lettre — sauf à écrire `{{clé}}` au clavier, que la règle de
 * saisie change en pastille dès la seconde accolade fermante. Elle porte les
 * marques du texte autour (gras, italique).
 *
 * Le modèle enregistré reste du texte `{{clé}}` : `templateVariableDocument`
 * fait la conversion à l'ouverture et à l'enregistrement, et le rendu PDF n'en
 * sait rien. Une clé que le modèle ne connaît pas garde sa forme `{{clé}}`,
 * signalée : c'est souvent une faute de frappe, que la génération laisserait
 * telle quelle dans le document.
 */
export const TemplateVariableNode = Node.create<TemplateVariableNodeOptions>({
  name: TEMPLATE_VARIABLE_NODE,

  group: 'inline',

  inline: true,

  atom: true,

  addOptions() {
    return { getVariables: () => [] };
  },

  addAttributes() {
    return {
      key: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-template-variable') ?? '',
      },
      // Jamais enregistré : changer ce numéro redessine la pastille quand les
      // libellés des variables changent (calculs chargés ou renommés).
      revision: { default: 0, rendered: false },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-template-variable]' }];
  },

  renderHTML({ node, HTMLAttributes }) {
    const key = typeof node.attrs.key === 'string' ? node.attrs.key : '';
    const label = this.options.getVariables().find((variable) => variable.key === key)?.label;

    if (label === undefined) {
      return [
        'span',
        mergeAttributes(HTMLAttributes, {
          'data-template-variable': key,
          'data-unknown': 'true',
          class: unknownVariablePillClassName,
        }),
        `{{${key}}}`,
      ];
    }

    return [
      'span',
      mergeAttributes(HTMLAttributes, { 'data-template-variable': key, class: variablePillClassName, title: label }),
      label,
    ];
  },

  renderText({ node }) {
    return `{{${typeof node.attrs.key === 'string' ? node.attrs.key : ''}}}`;
  },

  // Le texte d'un bloc lu par ProseMirror (`textContent`, copier) garde la
  // forme `{{clé}}`, celle qui s'enregistre.
  extendNodeSchema(extension) {
    return extension.name === TEMPLATE_VARIABLE_NODE
      ? { leafText: (node: { attrs: Record<string, unknown> }) => `{{${String(node.attrs.key ?? '')}}}` }
      : {};
  },

  addInputRules() {
    const type = this.type;
    return [
      new InputRule({
        find: /\{\{([a-z][a-z0-9_]*)\}\}$/,
        handler: ({ state, range, match }) => {
          state.tr.replaceWith(range.from, range.to, type.create({ key: match[1] }));
        },
      }),
    ];
  },
});
