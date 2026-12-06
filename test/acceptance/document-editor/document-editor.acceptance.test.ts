import { describe, test } from 'vitest';
import { withDocumentEditor } from './document-editor.dsl';

// Layer 1 — test cases in the words of an application that embeds the
// document editor: it hands over its content, its variables, its logo and,
// if it wants, its formulas. The editor knows no business of its own.

const VARIABLES = [
  { key: 'org_name', label: 'Nom de l’organisme' },
  { key: 'training_title', label: 'Intitulé de la formation' },
];

describe('Éditeur de documents, tel qu’une application l’embarque — acceptance', () => {
  test('AC-D1: le bloc « Logo » montre l’image que l’application donne', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({ paragraphs: ['Convention'], withLogoBlock: true, logoUrl: 'https://example.com/logo.png' });

      await app.theLogoBlockShowsTheImage('https://example.com/logo.png');
    });
  });

  test('AC-D2: sans logo, un exemple de même taille tient sa place', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({ paragraphs: ['Convention'], withLogoBlock: true, logoUrl: null });

      await app.theLogoBlockShowsTheExample('Votre logo');
    });
  });

  test('AC-D7: le bloc logo porte le nom que l’application lui donne, et dit où déposer le logo', async () => {
    await withDocumentEditor(async (app) => {
      await app.aDocument({
        paragraphs: ['Convention'],
        withLogoBlock: true,
        logoUrl: 'https://example.com/logo.png',
        logoLabel: 'Logo de l’organisme',
      });
      await app.theAuthorEntersTheDocument();

      await app.theLogoBlockIsCalled('Logo de l’organisme');
    });
    await withDocumentEditor(async (app) => {
      await app.aDocument({
        paragraphs: ['Convention'],
        withLogoBlock: true,
        logoUrl: null,
        logoHint: 'Déposez votre logo dans Paramètres : il s’imprimera ici.',
      });

      await app.theMissingLogoSays('Déposez votre logo dans Paramètres : il s’imprimera ici.');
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
