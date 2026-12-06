import '@testing-library/jest-dom/vitest';

import * as React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { EmailSubjectInput, type EmailSubjectInputHandle } from '../EmailSubjectInput';

/**
 * L'objet d'un e-mail montre ses variables en pastilles, comme le corps, mais
 * reste enregistré en texte : chaque pastille y est écrite `{{clé}}`.
 */

const VARIABLES = [
  { key: 'firstName', label: 'Prénom' },
  { key: 'trainingTitle', label: 'Intitulé de la formation' },
];

function renderSubject(value: string, onChange: (value: string) => void = () => {}) {
  const handle = React.createRef<EmailSubjectInputHandle>();
  const view = render(
    <>
      <span id="subject-label">Objet</span>
      <EmailSubjectInput
        ref={handle}
        value={value}
        onChange={onChange}
        variables={VARIABLES}
        labelledBy="subject-label"
        placeholder="Objet de l'e-mail"
      />
    </>
  );

  return { ...view, handle };
}

describe("Feature: les variables de l'objet en pastilles", () => {
  afterEach(() => {
    cleanup();
  });

  it("Given un objet avec une variable connue, When il s'affiche, Then elle apparaît en pastille sous son libellé", () => {
    renderSubject('Convocation : {{trainingTitle}}');

    const field = screen.getByRole('textbox', { name: 'Objet' });
    const pill = field.querySelector('[data-email-variable="trainingTitle"]');

    expect(pill).toHaveTextContent('Intitulé de la formation');
    expect(field).not.toHaveTextContent('{{trainingTitle}}');
  });

  it("Given une clé absente des variables du modèle, When l'objet s'affiche, Then elle reste du texte que le serveur refusera", () => {
    renderSubject('Bonjour {{inconnue}}');

    const field = screen.getByRole('textbox', { name: 'Objet' });

    expect(field.querySelector('[data-email-variable]')).toBeNull();
    expect(field).toHaveTextContent('Bonjour {{inconnue}}');
  });

  it("Given le menu des variables, When on en insère une, Then l'objet remonté l'écrit {{clé}}", () => {
    const onChange = vi.fn();
    const { handle } = renderSubject('Bienvenue ', onChange);

    act(() => {
      handle.current?.insertVariable('firstName');
    });

    expect(onChange).toHaveBeenLastCalledWith('Bienvenue {{firstName}}');
    expect(screen.getByRole('textbox', { name: 'Objet' }).querySelector('[data-email-variable="firstName"]')).toHaveTextContent(
      'Prénom'
    );
  });

  it('Given un objet, When on appuie sur Entrée, Then rien ne se passe : un objet tient sur une ligne', () => {
    const onChange = vi.fn();
    renderSubject('Bienvenue', onChange);

    const notPrevented = fireEvent.keyDown(screen.getByRole('textbox', { name: 'Objet' }), { key: 'Enter' });

    expect(notPrevented).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });
});
