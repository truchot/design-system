import { describe, test } from 'vitest';
import { ANNUAIRE, PAPPERS, withSourceLinks } from './source-links.dsl';

// Layer 1 — test cases in the words of the person who reads a card of
// « Paramètres » : the public pages its information comes from (Annuaire des
// entreprises, Pappers…), shown as small links of the design system.

describe('Liens de sources — acceptance', () => {
  test('AC-1: chaque source ouvre sa page publique dans un nouvel onglet', async () => {
    await withSourceLinks(async (app) => {
      await app.theCardCites([ANNUAIRE, PAPPERS]);

      await app.theReaderSeesTheSources([ANNUAIRE, PAPPERS]);
      await app.eachSourceOpensInANewTab();
    });
  });

  test('AC-2: le libellé respire, avec deux unités d’espacement de chaque côté', async () => {
    await withSourceLinks(async (app) => {
      await app.theCardCites([ANNUAIRE]);

      await app.theSourceHasInlinePadding(ANNUAIRE, 2);
    });
  });

  test('AC-3: au survol, le fond passe à un gris un peu plus soutenu', async () => {
    await withSourceLinks(async (app) => {
      await app.theCardCites([PAPPERS]);

      await app.theSourceDarkensOnHover(PAPPERS);
    });
  });

  test('AC-4: pressée, la source se tasse légèrement, comme un bouton', async () => {
    await withSourceLinks(async (app) => {
      await app.theCardCites([PAPPERS]);

      await app.theSourceShrinksWhenPressedLikeAButton(PAPPERS);
    });
  });
});
