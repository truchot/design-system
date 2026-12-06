import { describe, expect, it } from 'vitest';
import { splitIntoShownPages, type MeasuredBlock } from '../autoPageBreaks';

const block = (height: number, marginTop = 0, marginBottom = 0): MeasuredBlock => ({ height, marginTop, marginBottom });

describe('splitIntoShownPages', () => {
  it('garde sur une feuille ce qui tient, marges comprises', () => {
    expect(splitIntoShownPages([block(40), block(40, 10, 5)], 100)).toEqual([{ firstBlock: 0, usedHeight: 90 }]);
  });

  it('additionne les marges de deux blocs voisins (colonne flex, pas de fusion)', () => {
    expect(splitIntoShownPages([block(40, 0, 10), block(40, 15)], 100)).toEqual([
      { firstBlock: 0, usedHeight: 40 },
      { firstBlock: 1, usedHeight: 40 },
    ]);
  });

  it('ne compte pas la marge haute du premier bloc d’une feuille', () => {
    expect(splitIntoShownPages([block(90), block(90, 20), block(10, 30)], 100)).toEqual([
      { firstBlock: 0, usedHeight: 90 },
      { firstBlock: 1, usedHeight: 90 },
      { firstBlock: 2, usedHeight: 10 },
    ]);
  });

  it('laisse entier un bloc plus haut qu’une feuille', () => {
    expect(splitIntoShownPages([block(250), block(10)], 100)).toEqual([
      { firstBlock: 0, usedHeight: 250 },
      { firstBlock: 1, usedHeight: 10 },
    ]);
  });

  it('rend une feuille vide pour une page sans bloc', () => {
    expect(splitIntoShownPages([], 100)).toEqual([{ firstBlock: 0, usedHeight: 0 }]);
  });
});
