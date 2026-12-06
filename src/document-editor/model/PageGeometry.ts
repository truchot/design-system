/**
 * Une page A4 (595 × 842 pt, marges de 36 pt) dessinée dans l'éditeur à
 * 792 px de large. Toutes les mesures de page de l'éditeur en découlent, pour
 * qu'une page à l'écran contienne ce que contient une page imprimée.
 */
const A4 = { width: 595, height: 842, margin: 36 } as const;

/** Largeur d'une page dans l'éditeur, en pixels CSS. */
export const PAGE_WIDTH_PX = 792;

/** Pixels CSS par point. */
export const PX_PER_PT = PAGE_WIDTH_PX / A4.width;

/** Hauteur d'une page A4 à l'échelle de l'éditeur (≈ 1121 px). */
export const PAGE_HEIGHT_PX = A4.height * PX_PER_PT;

/** Marge de la page (haut, bas, côtés), à l'échelle de l'éditeur. */
export const PAGE_MARGIN_PX = A4.margin * PX_PER_PT;

/** Hauteur entre les marges haute et basse : le contenu et le pied de page s'y partagent. */
export const PAGE_INNER_HEIGHT_PX = PAGE_HEIGHT_PX - 2 * PAGE_MARGIN_PX;

/** Espace laissé entre le contenu et le pied de page, comme la zone réservée à l'impression. */
export const FOOTER_GAP_PX = 24;

/** Espace entre deux pages, sur le fond de l'éditeur. */
export const PAGE_GAP_PX = 32;
