/**
 * Case à cocher encadrée — Gherkin BDD.
 *
 * Feature: Un libellé qui contient un lien
 *   En tant que personne qui accepte des conditions
 *   Je veux lire les conditions depuis le libellé de la case
 *   Afin de savoir ce que j'accepte avant de cocher
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CheckboxButton } from '../checkbox-button';

afterEach(cleanup);

function renderWithLink(onCheckedChange = vi.fn()) {
  render(
    <CheckboxButton
      id="cgu"
      checked={false}
      onCheckedChange={onCheckedChange}
      label={
        <>
          J’accepte les <a href="#cgu">conditions générales</a>
        </>
      }
    />,
  );
  return onCheckedChange;
}

describe('CheckboxButton — libellé avec un lien', () => {
  it('Scénario : le lien apparaît dans le libellé', () => {
    renderWithLink();
    expect(screen.getByRole('link', { name: 'conditions générales' })).toHaveAttribute('href', '#cgu');
  });

  it('Scénario : cliquer le lien ne coche pas la case', () => {
    const onCheckedChange = renderWithLink();
    fireEvent.click(screen.getByRole('link', { name: 'conditions générales' }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('Scénario : cliquer le reste du libellé coche la case', () => {
    const onCheckedChange = renderWithLink();
    fireEvent.click(screen.getByText(/J’accepte les/));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
