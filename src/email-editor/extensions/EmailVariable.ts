import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';
import { Node, mergeAttributes } from '@tiptap/core';

export interface EmailVariableOptions {
  /** Libellé affiché dans la pastille, par clé de variable. */
  labels: Record<string, string>;
  /**
   * Classe de la pastille dans la feuille du gabarit (`<préfixe>-variable`).
   */
  className: string;
  /**
   * Attributs ajoutés à la pastille. Dans le gabarit, la classe `className`
   * suffit, stylée par la feuille du composeur ; hors du gabarit, l'objet y
   * ajoute ses classes Tailwind.
   */
  HTMLAttributes: Record<string, string>;
}

/**
 * Variable d'un modèle, en pastille dans le texte : « Prénom du formateur »
 * plutôt que `{{firstName}}`.
 *
 * Nœud atomique en ligne : on la pose ou on la retire d'un bloc, on ne la tape
 * pas lettre à lettre, ce qui évite une variable mal orthographiée que l'envoi
 * ne remplirait pas. Elle porte les marques du texte autour (gras, lien). La
 * normalisation l'écrit `{{clé}}` dans les blocs enregistrés.
 */
export const EmailVariable = Node.create<EmailVariableOptions>({
  name: EMAIL_EDITOR_NODE.variable,

  group: 'inline',

  inline: true,

  atom: true,

  addOptions() {
    return { className: 'email-variable', labels: {}, HTMLAttributes: {} };
  },

  addAttributes() {
    return {
      key: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-email-variable') ?? '',
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-email-variable]' }];
  },

  renderHTML({ node }) {
    const key = typeof node.attrs.key === 'string' ? node.attrs.key : '';

    return [
      'span',
      mergeAttributes({ 'data-email-variable': key, class: this.options.className }, this.options.HTMLAttributes),
      this.options.labels[key] ?? key,
    ];
  },

  renderText({ node }) {
    return `{{${typeof node.attrs.key === 'string' ? node.attrs.key : ''}}}`;
  },
});
