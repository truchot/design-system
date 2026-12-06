import { describe, test } from 'vitest';
import { withToolChoice } from './tool-choice.dsl';

// Layer 1 — a person choosing the tool they use (signature of a convention or
// a subcontracting contract, attendance…): one card per tool, the chosen one
// ringed, and until one is chosen, an illustration inviting to choose.

const documenso = { key: 'documenso', label: 'Documenso', url: 'https://documenso.com' };
const edusign = { key: 'edusign', label: 'EduSign', url: 'https://edusign.com' };

describe('Choix de l’outil, en cartes — acceptance', () => {
  test('AC-1: chaque outil a sa carte, et aucun n’est choisi d’emblée', async () => {
    await withToolChoice(async (app) => {
      await app.theToolsAreOffered([edusign, documenso]);

      await app.eachToolHasItsCard('EduSign', 'Documenso');
      await app.noToolIsChosen();
    });
  });

  test('AC-2: choisir une carte la désigne ; la rechoisir revient à n’en choisir aucune', async () => {
    await withToolChoice(async (app) => {
      await app.theToolsAreOffered([edusign, documenso], { chosen: 'documenso' });

      await app.theChosenToolIs('Documenso');
      await app.choosingItReports('EduSign', 'edusign');
      await app.choosingItReports('Documenso', '');
    });
  });

  test('AC-4: chaque case porte le seul nom de son outil, le logo restant décoratif', async () => {
    await withToolChoice(async (app) => {
      await app.theToolsAreOffered([edusign, documenso]);

      await app.eachCardIsNamedByItsToolAlone('EduSign', 'Documenso');
    });
  });

  test('AC-3: tant qu’aucun outil n’est choisi, une illustration invite à en choisir un', async () => {
    await withToolChoice(async (app) => {
      await app.theEmptyStateAsks(
        'Veuillez sélectionner un outil de signature ci-dessous pour commencer.',
        'Configurez votre outil de signature électronique dans la section ci-dessous.',
      );
    });
  });
});
