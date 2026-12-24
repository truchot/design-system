/**
 * Typographie des blocs d'un e-mail rédigé dans l'éditeur, définie une fois :
 * le gabarit d'envoi la pose en ligne, l'éditeur la reprend dans sa
 * feuille, pour que la rédaction et l'e-mail rendu se superposent. Les marges
 * sont celles des classes `my-4` et `mt-6 mb-3` de `ContentEmail`.
 */
export const EMAIL_CONTENT_TYPOGRAPHY = {
  paragraph: { fontSize: '18px', lineHeight: '1.6', marginTop: '16px', marginBottom: '16px' },
  heading: { fontSize: '24px', lineHeight: '1.3', marginTop: '24px', marginBottom: '12px' },
} as const;

/** Typographie d'un bloc de texte, en valeurs CSS. */
export interface EmailContentTypography {
  fontSize: string;
  lineHeight: string;
  marginTop: string;
  marginBottom: string;
  /** Celle du gabarit si elle est absente. */
  fontFamily?: string;
  fontWeight?: string;
}

/**
 * Retrait d'une liste et écart entre ses éléments. Le texte et les marges
 * d'une liste sont ceux du paragraphe ; l'éditeur reprend ces valeurs comme le
 * reste de la typographie.
 */
export const EMAIL_LIST_LAYOUT = { paddingLeft: '1.5em', itemGap: '4px' } as const;
