import type { EmailContentBlock } from './EmailContentBlock';

/**
 * L'habillage des blocs, pris dans le vrai gabarit d'envoi.
 *
 * Le document d'aperçu, rendu par le gabarit, porte un exemplaire de chaque bloc
 * dans un `<template data-email-block-skin="…">` posé là où va le contenu.
 * L'éditeur clone ces exemplaires autour du texte rédigé : la marque n'est
 * décrite qu'une fois, par le gabarit. Un `<template>` ne s'affiche pas, et
 * n'a pas sa place dans l'e-mail envoyé.
 */
export const EMAIL_BLOCK_SKIN_ATTRIBUTE = 'data-email-block-skin';

/** Les repères que l'éditeur remplace par le texte, la cible, l'image et sa description. */
export const EMAIL_BLOCK_SKIN_TOKEN = {
  text: 'email-skin-text',
  href: 'https://email-skin.invalid/href',
  src: 'https://email-skin.invalid/src',
  alt: 'email-skin-alt',
} as const;

const text = [{ text: EMAIL_BLOCK_SKIN_TOKEN.text }];

/** Un exemplaire de chaque bloc, à rendre par le gabarit d'envoi comme un contenu ordinaire. */
export const EMAIL_BLOCK_SKIN_SAMPLES: readonly EmailContentBlock[] = [
  { type: 'heading', content: text },
  { type: 'paragraph', content: text },
  { type: 'list', ordered: false, items: [text] },
  { type: 'list', ordered: true, items: [text] },
  { type: 'button', label: EMAIL_BLOCK_SKIN_TOKEN.text, href: EMAIL_BLOCK_SKIN_TOKEN.href },
  { type: 'image', src: EMAIL_BLOCK_SKIN_TOKEN.src, alt: EMAIL_BLOCK_SKIN_TOKEN.alt },
];
