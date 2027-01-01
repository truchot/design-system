import { describe, test } from 'vitest';
import { withAField } from './field-validity.dsl';

// Layer 1 — test cases in the words of the person who fills a form in.

describe('Un champ laisse le temps de répondre avant de signaler une erreur — acceptance', () => {
  test('AC-1: un champ obligatoire que personne n’a touché reste neutre', async () => {
    await withAField(async (app) => {
      await app.aRequiredField('email');

      await app.theFieldStaysNeutral();
    });
  });

  test('AC-2: une adresse incomplète se signale quand on quitte le champ, l’erreur à la place de la description', async () => {
    await withAField(async (app) => {
      await app.aRequiredField('email');
      await app.thePersonFillsItWith('camille@');

      await app.theFieldShowsItsError();
    });
  });

  test('AC-3: l’erreur disparaît dès que l’adresse est corrigée', async () => {
    await withAField(async (app) => {
      await app.aRequiredField('email');
      await app.thePersonFillsItWith('camille@');
      await app.thePersonFillsItWith('camille@example.fr');

      await app.theFieldStaysNeutral();
    });
  });

  test('AC-4: un texte long suit la même règle', async () => {
    await withAField(async (app) => {
      await app.aRequiredField('multiline');
      await app.theFieldStaysNeutral();

      await app.thePersonFillsItWith('');
      await app.theFieldShowsItsError();
    });
  });

  test('AC-5: un formulaire qui valide lui-même ses champs (noValidate) garde la main', async () => {
    await withAField(async (app) => {
      await app.aRequiredFieldCheckedByTheApplication('email');
      await app.thePersonFillsItWith('camille@');
      await app.theFieldStaysNeutral();

      await app.theApplicationRejectsIt();
      await app.theControlIsInError();
    });
  });
});
