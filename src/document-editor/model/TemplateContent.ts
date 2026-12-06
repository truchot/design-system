/**
 * Le contenu d'un document : du JSON TipTap, fait de pages (`page`), chacune
 * avec son pied de page (`pageFooter`). C'est ce que l'éditeur reçoit et rend
 * dans `onUpdate`, variables écrites `{{clé}}` dans le texte.
 */

export interface TiptapNode {
  type: string;
  content?: TiptapNode[];
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
}

export interface TiptapDocument {
  type: 'doc';
  content: TiptapNode[];
}

/** Un pied de page vide, que l'on remplit dans l'éditeur. */
export const defaultPageFooterNode: TiptapNode = {
  type: 'pageFooter',
  content: [{ type: 'paragraph' }],
};

/** Une page vide avec son pied de page : le contenu d'un nouveau document. */
export const emptyPageDocument: TiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'page',
      content: [{ type: 'paragraph' }, defaultPageFooterNode],
    },
  ],
};
