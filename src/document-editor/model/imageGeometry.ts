/**
 * Une image d'un document (un logo le plus souvent), en points
 * PDF : le PDF et l'éditeur (à son échelle) la dessinent à la même taille.
 *
 * Sans largeur choisie, l'image tient dans {@link IMAGE_DEFAULT_BOX},
 * proportions conservées. Un logo en longueur (5:1) y fait ~110 × 22 pt, à
 * peine plus haut que les capitales du titre (22 pt) : le titre reste
 * l'information principale du document.
 */
export const IMAGE_DEFAULT_BOX = { width: 110, height: 40 } as const;

/** Espace entre le bas d'une image et le haut des lettres du texte qui la suit. */
export const IMAGE_GAP = 28;

/** Largeur utile d'une page A4 des modèles (595 pt moins deux marges de 36 pt). */
const A4_CONTENT_WIDTH = 595 - 2 * 36;

/** Largeurs qu'un auteur peut donner à une image, en points : de quoi rester visible, au plus la largeur utile de la page. */
export const IMAGE_WIDTH_BOUNDS = { min: 24, max: A4_CONTENT_WIDTH } as const;

/** Une largeur choisie, ramenée dans {@link IMAGE_WIDTH_BOUNDS} et arrondie au point. */
export function boundedImageWidth(width: number): number {
  return Math.round(Math.min(IMAGE_WIDTH_BOUNDS.max, Math.max(IMAGE_WIDTH_BOUNDS.min, width)));
}

/**
 * Taille d'une image de ces dimensions (pixels) : à la largeur choisie,
 * hauteur proportionnelle, ou sinon réduite pour tenir dans
 * {@link IMAGE_DEFAULT_BOX}, jamais agrandie.
 */
export function imageSize(natural: { width: number; height: number }, width: number | null): { width: number; height: number } {
  const scale =
    width === null
      ? Math.min(IMAGE_DEFAULT_BOX.width / natural.width, IMAGE_DEFAULT_BOX.height / natural.height, 1)
      : boundedImageWidth(width) / natural.width;
  return { width: natural.width * scale, height: natural.height * scale };
}

/** @deprecated Ancien nom de {@link IMAGE_DEFAULT_BOX}, du temps du bloc logo. */
export const LOGO_BOX = IMAGE_DEFAULT_BOX;
/** @deprecated Ancien nom de {@link IMAGE_GAP}, du temps du bloc logo. */
export const LOGO_GAP = IMAGE_GAP;
