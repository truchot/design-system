/**
 * Blocs du contenu d'un e-mail rédigé dans l'éditeur d'e-mails : newsletter ou
 * modèle d'e-mail système.
 *
 * Cette forme est celle qui est **persistée** : une union discriminée, plate et
 * sérialisable en JSON. L'éditeur reconstruit son document depuis ces blocs, et
 * le rendu de l'e-mail les lit directement. Personne ne stocke ni ne relit un
 * document TipTap.
 *
 * Déclarés en `type` et non en `interface` : seuls les littéraux de type
 * reçoivent la signature d'index implicite qui les rend assignables à
 * `Prisma.InputJsonValue`. C'est ce qui permet d'écrire une colonne JSON sans
 * aucune assertion de type (ADR-25).
 */

/**
 * Segment de texte homogène à l'intérieur d'un bloc titre ou paragraphe.
 *
 * Les marques sont optionnelles et valent toujours `true` quand elles sont
 * présentes : une marque absente n'est pas `false`, elle n'existe pas. Le texte
 * peut porter des variables, écrites `{{clé}}`.
 */
export type EmailInlineRun = {
  text: string;
  bold?: true;
  italic?: true;
  strike?: true;
  href?: string;
};

export type EmailHeadingBlock = {
  type: 'heading';
  content: EmailInlineRun[];
};

export type EmailParagraphBlock = {
  type: 'paragraph';
  content: EmailInlineRun[];
};

/**
 * Liste à puces (`ordered: false`) ou numérotée : un élément par entrée, fait
 * des mêmes segments qu'un paragraphe. Plate : une liste imbriquée collée est
 * ramenée à ses éléments, dans l'ordre, au même niveau.
 */
export type EmailListBlock = {
  type: 'list';
  ordered: boolean;
  items: EmailInlineRun[][];
};

export type EmailButtonBlock = {
  type: 'button';
  label: string;
  href: string;
};

export type EmailImageBlock = {
  type: 'image';
  src: string;
  alt: string;
};

export type EmailContentBlock =
  | EmailHeadingBlock
  | EmailParagraphBlock
  | EmailListBlock
  | EmailButtonBlock
  | EmailImageBlock;

/** Seul protocole accepté par défaut pour un lien, une cible de bouton ou une image. */
export const EMAIL_URL_PREFIX = 'https://';

/**
 * Noms des nœuds propres à l'éditeur dans un document TipTap.
 *
 * Partagés entre les extensions de l'éditeur d'e-mail et la normalisation
 * d'`EmailContent` : les deux doivent parler du même nœud. Ils ne sont jamais
 * persistés, seuls les blocs le sont.
 */
export const EMAIL_EDITOR_NODE = {
  button: 'emailButton',
  image: 'emailImage',
  variable: 'emailVariable',
} as const;

export function isEmailTextBlock(
  block: EmailContentBlock
): block is EmailHeadingBlock | EmailParagraphBlock {
  return block.type === 'heading' || block.type === 'paragraph';
}

/**
 * Segments de texte d'un bloc : ceux d'un titre ou d'un paragraphe, ou ceux de
 * tous les éléments d'une liste, à la suite. Aucun pour un bouton ou une image.
 */
export function emailInlineRunsOf(block: EmailContentBlock): readonly EmailInlineRun[] {
  switch (block.type) {
    case 'heading':
    case 'paragraph':
      return block.content;
    case 'list':
      return block.items.flat();
    default:
      return [];
  }
}
