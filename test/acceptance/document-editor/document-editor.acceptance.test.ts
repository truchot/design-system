import { describe, test } from 'vitest';
import { withDocumentEditor } from './document-editor.dsl';

// Layer 1 — test cases in the words of an application that embeds the
// document editor: it hands over its content, its variables, its images and,
// if it wants, its formulas. The editor knows no business of its own.

const VARIABLES = [
  { key: 'org_name', label: 'Nom de l’organisme' },
  { key: 'training_title', label: 'Intitulé de la formation' },
];
const IMAGE_VARIABLES = [{ key: 'org_logo', label: 'Logo de l’organisme' }];

describe('Éditeur de documents, tel qu’une application l’embarque — acceptance', () => {
  test('AC-D1: un bloc Image montre l’image que l’application donne pour sa variable, nommée par son libellé', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({
        paragraphs: ['Convention'],
        withImageBlockOf: 'org_logo',
        imageVariables: IMAGE_VARIABLES,
        imageValues: { org_logo: 'https://example.com/logo.png' },
      });

      await app.theImageBlockShows('https://example.com/logo.png', 'Logo de l’organisme');
    });
  });

  test('AC-D2: sans image pour sa variable, un exemple à son nom tient sa place et dit où la déposer', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({
        paragraphs: ['Convention'],
        withImageBlockOf: 'org_logo',
        imageVariables: IMAGE_VARIABLES,
        imageValues: { org_logo: null },
      });

      await app.theImageBlockShowsTheExample('Logo de l’organisme');
      await app.theMissingImageSays('Aucune image pour « Logo de l’organisme » : déposez-la pour qu’elle s’imprime ici.');
    });
  });

  test('AC-D7: un ancien bloc logo s’ouvre en bloc Image de la variable que l’application désigne ; les variables image restent hors du menu « Variables »', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({
        paragraphs: ['Convention'],
        withLegacyLogoBlock: true,
        variables: VARIABLES,
        imageVariables: IMAGE_VARIABLES,
        imageValues: { org_logo: 'https://example.com/logo.png' },
        logoVariable: 'org_logo',
      });

      await app.theImageBlockShows('https://example.com/logo.png', 'Logo de l’organisme');
      await app.theAuthorEntersTheDocument();
      await app.theBlockTypesInclude('Image');
      await app.theVariablesMenuOffers(['Nom de l’organisme', 'Intitulé de la formation']);
    });
  });

  test('AC-D3: une variable se lit par son libellé, et l’application la reçoit écrite {{clé}}', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({ paragraphs: ['Formation {{training_title}}'], variables: VARIABLES });
      await app.theDocumentShowsThePills(['Intitulé de la formation']);

      await app.theAuthorEntersTheDocument();
      await app.theAuthorChoosesInTheVariablesMenu('Nom de l’organisme');

      await app.theApplicationReceives('Formation {{training_title}}{{org_name}}');
    });
  });

  test('AC-D4: sans calculs, le menu « Variables » ne propose aucune formule', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({ paragraphs: ['Bonjour'], variables: VARIABLES });
      await app.theAuthorEntersTheDocument();

      await app.theVariablesMenuOffers(['Nom de l’organisme', 'Intitulé de la formation']);
    });
  });

  test('AC-D5: avec un catalogue, une formule propose ses données chiffrées et leur valeur d’exemple', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({
        paragraphs: ['Durée'],
        variables: VARIABLES,
        formulas: {
          data: [
            { key: 'training_hours', label: 'Nombre d’heures', example: '35' },
            { key: 'training_days_count', label: 'Nombre de journées', example: '5' },
          ],
        },
      });
      await app.theAuthorEntersTheDocument();
      await app.theAuthorChoosesInTheVariablesMenu('Créer une formule personnalisée');

      await app.theFormulaOffersTheData([
        { label: 'Nombre d’heures', value: '35' },
        { label: 'Nombre de journées', value: '5' },
      ]);
    });
  });

  test('AC-D6: une page vide dit ce que l’application lui fait dire', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({ paragraphs: [''], placeholder: 'Rédigez votre contrat…' });

      await app.anEmptyPageReads('Rédigez votre contrat…');
    });
  });
});
