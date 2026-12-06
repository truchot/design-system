/**
 * Calcul des sauts de page automatiques d'une page du modèle : où la
 * page A4 est pleine, d'après la hauteur mesurée de chacun de ses blocs.
 * Fonction pure : la mesure se fait dans l'éditeur (`AutoPagination`).
 */

/** Un bloc d'une page, mesuré à l'écran, en pixels. */
export interface MeasuredBlock {
  height: number;
  marginTop: number;
  marginBottom: number;
}

/** Une page affichée : l'index de son premier bloc et la hauteur que ses blocs occupent. */
export interface ShownPage {
  firstBlock: number;
  usedHeight: number;
}

/**
 * Découpe les blocs d'une page en pages affichées d'au plus `capacity` pixels.
 *
 * Les blocs d'une page s'empilent dans une colonne flex : leurs marges
 * s'additionnent, sans se fondre. Le premier bloc d'une page affichée n'a pas
 * de marge au-dessus. Un bloc qui ne tient plus ouvre la page suivante ; un
 * bloc plus haut qu'une page reste entier, seul sur la sienne.
 */
export function splitIntoShownPages(blocks: readonly MeasuredBlock[], capacity: number): ShownPage[] {
  const pages: ShownPage[] = [{ firstBlock: 0, usedHeight: 0 }];
  let previousMarginBottom = 0;

  blocks.forEach((block, index) => {
    const page = pages[pages.length - 1];
    const isFirst = index === page.firstBlock;
    const needed = isFirst ? block.height : previousMarginBottom + block.marginTop + block.height;

    if (!isFirst && page.usedHeight + needed > capacity) {
      pages.push({ firstBlock: index, usedHeight: block.height });
    } else {
      page.usedHeight += needed;
    }
    previousMarginBottom = block.marginBottom;
  });

  return pages;
}
