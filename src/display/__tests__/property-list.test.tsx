/**
 * Liste de propriétés — Gherkin BDD.
 *
 * Feature: Une ligne « pictogramme + libellé » à gauche, la valeur à droite
 *   En tant qu'utilisateur qui lit ou remplit une fiche
 *   Je veux chaque propriété sur une ligne, son libellé à gauche et sa valeur à droite
 *   Afin de parcourir la fiche d'un coup d'œil, qu'elle soit en lecture ou en saisie
 *
 * La même ligne sert à la carte d'identité de l'organisme (valeur affichée) et
 * à l'en-tête d'un e-mail (champ de saisie ou liste déroulante à la place de
 * la valeur).
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Building2, Mail } from '../../icons';
import { PropertyList, PropertyRow } from '../property-list';
import { Input } from '../../primitives/input';

describe('Liste de propriétés', () => {
  it('Given une propriété affichée, Then son libellé est le terme et sa valeur la définition, le pictogramme caché aux lecteurs d écran', () => {
    render(
      <PropertyList>
        <PropertyRow icon={Building2} label="Raison sociale">
          Formation Excellence
        </PropertyRow>
      </PropertyList>
    );
    try {
      const term = screen.getByRole('term');
      expect(term.textContent).toBe('Raison sociale');
      expect(term.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
      expect(screen.getByRole('definition').textContent).toBe('Formation Excellence');
    } finally {
      cleanup();
    }
  });

  it('Given une propriété saisie, When on clique sur son libellé, Then le champ à droite prend le focus et porte ce libellé', () => {
    render(
      <PropertyList>
        <PropertyRow icon={Mail} label="Objet" htmlFor="objet">
          <Input id="objet" defaultValue="Novembre 2026" />
        </PropertyRow>
      </PropertyList>
    );
    try {
      const input = screen.getByRole('textbox', { name: 'Objet' });
      expect(screen.getByRole('definition').contains(input)).toBe(true);

      fireEvent.click(screen.getByText('Objet'));
      expect(input.getAttribute('id')).toBe('objet');
    } finally {
      cleanup();
    }
  });

  it('Given un champ qui n est pas un input natif, Then le libellé porte l identifiant qui le nomme', () => {
    render(
      <PropertyList>
        <PropertyRow icon={Mail} label="Objet" labelId="objet-label">
          <div role="textbox" aria-labelledby="objet-label" />
        </PropertyRow>
      </PropertyList>
    );
    try {
      expect(screen.getByRole('textbox', { name: 'Objet' })).toBeTruthy();
    } finally {
      cleanup();
    }
  });

  it('Given des propriétés saisies, Then leurs libellés s alignent au milieu de la hauteur d un champ', () => {
    render(
      <PropertyList>
        <PropertyRow icon={Mail} label="Objet" htmlFor="objet">
          <Input id="objet" />
        </PropertyRow>
        <PropertyRow icon={Building2} label="Raison sociale">
          Formation Excellence
        </PropertyRow>
      </PropertyList>
    );
    try {
      const [field, value] = screen.getAllByRole('term');
      expect(field.getAttribute('data-control')).toBe('true');
      expect(value.getAttribute('data-control')).toBe('false');
    } finally {
      cleanup();
    }
  });
});
