/**
 * Le logo de l'organisme en tête d'un document, en points PDF : le PDF et
 * l'éditeur (à son échelle) le dessinent à la même taille.
 *
 * Le logo tient dans {@link LOGO_BOX}, proportions conservées. Un logo en
 * longueur (5:1) y fait ~110 × 22 pt, à peine plus haut que les capitales du
 * titre (22 pt) : le titre reste l'information principale du document.
 */
export const LOGO_BOX = { width: 110, height: 40 } as const;

/** Espace entre le bas du logo et le haut des lettres du texte qui le suit. */
export const LOGO_GAP = 28;
