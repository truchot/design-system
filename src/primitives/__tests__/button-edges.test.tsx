/**
 * Les marges d'un bouton — marge du texte et icône d'un côté, de l'autre ou d'aucun.
 *
 * Feature: Une icône d'un côté, de l'autre ou d'aucun
 *   En tant que personne qui compose un bouton
 *   Je veux placer l'icône avant ou après le texte, ou ne pas en mettre
 *   Afin que la marge d'icône et la marge du texte suivent toujours
 *
 * Les marges d'icône tiennent à `:first-child` et `:last-child`, qui ignorent
 * les nœuds texte : le texte nu doit donc devenir un élément.
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button, ButtonCircleIcon, buttonVariants } from '../button';

describe('Feature: Une icône d\'un côté, de l\'autre ou d\'aucun', () => {
  it('Given une icône ronde après le texte, Then elle est le dernier enfant et pas le premier', () => {
    render(
      <Button>
        Continuer
        <ButtonCircleIcon>→</ButtonCircleIcon>
      </Button>,
    );
    const button = screen.getByRole('button', { name: /Continuer/ });

    expect(button.firstElementChild?.textContent).toBe('Continuer');
    expect(button.lastElementChild?.getAttribute('data-slot')).toBe('button-circle-icon');
  });

  it('Given une icône avant le texte, Then elle est le premier enfant et pas le dernier', () => {
    render(
      <Button>
        <svg aria-hidden="true" />
        Ajouter
      </Button>,
    );
    const button = screen.getByRole('button', { name: /Ajouter/ });

    expect(button.firstElementChild?.tagName.toLowerCase()).toBe('svg');
    expect(button.lastElementChild?.textContent).toBe('Ajouter');
  });

  it('Given un lien rendu par asChild, Then son texte est aussi enveloppé', () => {
    render(
      <Button asChild>
        <a href="/suite">
          <svg aria-hidden="true" />
          Suite
        </a>
      </Button>,
    );

    expect(screen.getByRole('link', { name: /Suite/ }).lastElementChild?.textContent).toBe('Suite');
  });
});

describe('Feature: Marge du texte proportionnelle au blanc vertical, sur tout bouton', () => {
  it.each(['default', 'xs', 'sm', 'lg'] as const)(
    'Given la taille %s, Then la marge du texte vaut 1,5 fois le blanc au-dessus des capitales',
    (size) => {
      const classes = buttonVariants({ size });

      expect(classes).toContain('[--btn-pad:calc((var(--btn-h)-1cap)*var(--btn-pad-ratio))]');
      expect(classes).toContain('[--btn-pad-ratio:0.75]');
    },
  );

  it('Given la taille icon, Then le texte n\'a pas de marge', () => {
    expect(buttonVariants({ size: 'icon' })).toContain('[--btn-pad-ratio:0]');
  });

  it('Given une variante à bordure, Then l\'écart de l\'icône ronde compte la bordure', () => {
    expect(buttonVariants({ variant: 'outline' })).toContain('[--btn-border:1px]');
  });
});
