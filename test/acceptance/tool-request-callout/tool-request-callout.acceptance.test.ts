import { describe, test } from 'vitest';
import { DESKTOP, MOBILE, withToolRequestCallout } from './tool-request-callout.dsl';

// Layer 1 — test cases in the words of the person choosing a signature or
// attendance tool: under the list of tools, an encart « Votre outil n'est pas
// dans la liste ? » offers to « Faire une demande ».

describe('Encart « Votre outil n’est pas dans la liste ? » — acceptance', () => {
  test('AC-1: l’encart invite à faire une demande, et le bouton l’ouvre', async () => {
    await withToolRequestCallout(async (app) => {
      await app.theToolListEndsWithTheCallout();

      await app.theReaderIsAskedWhetherTheirToolIsMissing();
      await app.pressingTheButtonOpensTheRequest();
    });
  });

  test('AC-2: sur mobile, « Faire une demande » passe à la ligne, sous le texte', async () => {
    await withToolRequestCallout(async (app) => {
      await app.theToolListEndsWithTheCallout();

      await app.theButtonSitsBelowTheText(MOBILE);
    });
  });

  test('AC-3: sur ordinateur, le bouton reste à droite du texte', async () => {
    await withToolRequestCallout(async (app) => {
      await app.theToolListEndsWithTheCallout();

      await app.theButtonSitsBesideTheText(DESKTOP);
    });
  });
});
