import { describe, test } from 'vitest';
import { bullets, button, heading, numbers, p, withEmailEditor } from './block-toolbar.dsl';

// Layer 1 — test cases in the words of the person who writes an e-mail: the
// same block toolbar as the document editor, in the manner of the WordPress
// block editor.

describe('Barre d’outils du bloc, éditeur d’e-mail — acceptance', () => {
  test('AC-E1: la barre se lit en segments : le bloc et sa position, la mise en forme, l’insertion, les options du bloc', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailWithImagesMadeOf([p('Bonjour'), button('Découvrir')]);
      await app.theWriterWritesIn('Bonjour');

      await app.theToolbarReadsInSegments(['Bloc', 'Mise en forme', 'Insertion', 'Options du bloc']);
    });
  });

  test('AC-E2: un bouton se remonte au-dessus du paragraphe, sans sortir de l’e-mail', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([p('Bonjour'), button('Découvrir')]);
      await app.theWriterWritesIn('Découvrir');

      await app.theBlockCannotMove('down');
      await app.theWriterMovesTheBlock('up');

      await app.theEmailReads([button('Découvrir'), p('Bonjour')]);
    });
  });

  test('AC-E3: le menu ⋮ duplique et supprime un bloc', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([p('Bonjour'), p('À bientôt')]);

      await app.theWriterWritesIn('Bonjour');
      await app.theWriterChoosesInTheBlockMenu('Dupliquer');
      await app.theEmailReads([p('Bonjour'), p('Bonjour'), p('À bientôt')]);

      await app.theWriterWritesIn('À bientôt');
      await app.theWriterChoosesInTheBlockMenu('Supprimer');
      await app.theEmailReads([p('Bonjour'), p('Bonjour')]);
    });
  });

  test('AC-E4: le barré, moins courant, passe sous le chevron « plus de mise en forme »', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([p('Bonjour')]);
      await app.theWriterWritesIn('Bonjour');

      await app.theMoreFormattingMenuOffers(['Barré']);
    });
  });

  test('AC-E5: le bouton se choisit dans le sélecteur de bloc, à côté du paragraphe et du titre, et n’a plus d’outil à lui', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([p('Bonjour')]);
      await app.theWriterWritesIn('Bonjour');

      await app.theBlockSelectorOffers(['Titre', 'Paragraphe', 'Liste à puces', 'Liste numérotée', 'Bouton']);
      await app.theToolbarHasNoTool('Insérer un bouton');
    });
  });

  test('AC-E6: choisir « Bouton » change le paragraphe en bouton, son texte repris, une fois son lien donné ; le sélecteur montre déjà « Bouton » pendant la saisie du lien', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([p('Bonjour'), p('Découvrir le programme')]);
      await app.theWriterWritesIn('Découvrir le programme');

      await app.theWriterChoosesTheBlockType('Bouton');
      await app.theBlockTypeShownIs('Bouton');
      await app.theButtonFormProposesTheText('Découvrir le programme');
      await app.theWriterGivesTheButtonLink('https://example.com/programme');

      await app.theEmailReads([p('Bonjour'), button('Découvrir le programme')]);
      await app.theButtonLeadsTo('Découvrir le programme', 'https://example.com/programme');
    });
  });

  test('AC-E7: renoncer au lien laisse le paragraphe tel quel', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([p('Découvrir')]);
      await app.theWriterWritesIn('Découvrir');

      await app.theWriterChoosesTheBlockType('Bouton');
      await app.theWriterCancelsTheButtonForm();

      await app.theEmailReads([p('Découvrir')]);
    });
  });

  test('AC-E8: un bouton redevient un paragraphe ou un titre depuis le même sélecteur', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([button('Découvrir'), button('S’inscrire')]);

      await app.theWriterWritesIn('Découvrir');
      await app.theWriterChoosesTheBlockType('Paragraphe');
      await app.theWriterWritesIn('S’inscrire');
      await app.theWriterChoosesTheBlockType('Titre');

      await app.theEmailReads([p('Découvrir'), heading('S’inscrire')]);
    });
  });

  test('AC-E9: un modèle sans adresse à donner à un bouton ne propose pas « Bouton »', async () => {
    await withEmailEditor(async (app) => {
      await app.aSystemEmailWithoutLinkAddressMadeOf([p('Bonjour')]);
      await app.theWriterWritesIn('Bonjour');

      await app.theBlockSelectorOffers(['Titre', 'Paragraphe', 'Liste à puces', 'Liste numérotée']);
    });
  });

  test('AC-E10: « Liste à puces » fait du paragraphe un élément de liste, et le paragraphe suivant rejoint la même liste', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([p('Vous pourrez :'), p('suivre vos dossiers'), p('préparer vos audits')]);

      await app.theWriterWritesIn('suivre vos dossiers');
      await app.theWriterChoosesTheBlockType('Liste à puces');
      await app.theEmailReads([p('Vous pourrez :'), bullets('suivre vos dossiers'), p('préparer vos audits')]);

      await app.theWriterWritesIn('préparer vos audits');
      await app.theWriterChoosesTheBlockType('Liste à puces');
      await app.theEmailReads([p('Vous pourrez :'), bullets('suivre vos dossiers', 'préparer vos audits')]);
    });
  });

  test('AC-E11: une liste à puces devient numérotée depuis le sélecteur, qui montre le type de la liste', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([bullets('Acceptez l’invitation', 'Choisissez un mot de passe')]);
      await app.theWriterWritesIn('Choisissez un mot de passe');

      await app.theBlockTypeShownIs('Liste à puces');
      await app.theWriterChoosesTheBlockType('Liste numérotée');

      await app.theEmailReads([numbers('Acceptez l’invitation', 'Choisissez un mot de passe')]);
    });
  });

  test('AC-E12: « Paragraphe » sort un élément de la liste', async () => {
    await withEmailEditor(async (app) => {
      await app.anEmailMadeOf([numbers('Acceptez l’invitation', 'À bientôt')]);
      await app.theWriterWritesIn('À bientôt');

      await app.theWriterChoosesTheBlockType('Paragraphe');

      await app.theEmailReads([numbers('Acceptez l’invitation'), p('À bientôt')]);
    });
  });
});
