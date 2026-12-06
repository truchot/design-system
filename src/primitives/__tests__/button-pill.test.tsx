/**
 * Bouton pilule — une icône ronde se loge dans l'extrémité où on la met.
 *
 * Feature: Une icône ronde d'un côté, de l'autre ou d'aucun
 *   En tant que personne qui compose un bouton pilule
 *   Je veux placer l'icône ronde avant ou après le texte, ou ne pas en mettre
 *   Afin que l'écart concentrique et la compensation optique suivent toujours
 *
 * Les écarts tiennent à `:first-child` et `:last-child`, qui ignorent les
 * nœuds texte : le texte nu doit donc devenir un élément.
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button, ButtonCircleIcon } from '../button';

describe('Feature: Une icône ronde d\'un côté, de l\'autre ou d\'aucun', () => {
  it('Given une icône ronde après le texte, Then elle est le dernier enfant et pas le premier', () => {
    render(
      <Button shape="pill">
        Continuer
        <ButtonCircleIcon>→</ButtonCircleIcon>
      </Button>,
    );
    const button = screen.getByRole('button', { name: /Continuer/ });

    expect(button.firstElementChild?.textContent).toBe('Continuer');
    expect(button.lastElementChild?.getAttribute('data-slot')).toBe('button-circle-icon');
  });

  it('Given une icône ronde avant le texte, Then elle est le premier enfant et pas le dernier', () => {
    render(
      <Button shape="pill">
        <ButtonCircleIcon>+</ButtonCircleIcon>
        Ajouter
      </Button>,
    );
    const button = screen.getByRole('button', { name: /Ajouter/ });

    expect(button.firstElementChild?.getAttribute('data-slot')).toBe('button-circle-icon');
    expect(button.lastElementChild?.textContent).toBe('Ajouter');
  });

  it('Given un bouton qui n\'est pas une pilule, Then son contenu est rendu tel quel', () => {
    render(<Button>Enregistrer</Button>);

    expect(screen.getByRole('button', { name: 'Enregistrer' }).children).toHaveLength(0);
  });
});
