/**
 * Onboarding à la charte — Gherkin BDD.
 *
 * Feature: Un onboarding unique, à la charte
 *   En tant que personne qui découvre une application
 *   Je veux que chaque étape d'onboarding ait la même allure
 *   Afin de reconnaître l'application d'un écran à l'autre
 *
 * Le modèle : une illustration, un grand titre, du texte en tokens du design
 * system, l'aperçu de l'app à droite sur grand écran. OnboardingStep le porte
 * pour toutes les pages d'onboarding, qui ne recopient plus leur mise en page.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OnboardingStep } from '../onboarding-step';

/** Couleurs Tailwind brutes, hors tokens du design system. */
const RAW_PALETTE = /\b(?:bg|text|border)-(?:gray|slate|blue|green|red)-\d{2,3}\b/;

describe('Feature: Un onboarding unique, à la charte', () => {
  describe('Scenario: une étape d\'un parcours en plusieurs étapes', () => {
    it('Given l\'étape 2 sur 7 du parcours formateur, Then elle affiche illustration, titre, progression accessible et aperçu', () => {
      try {
        const { container } = render(
          <OnboardingStep
            currentStep={2}
            totalSteps={7}
            stepTitle="Statut légal"
            title="Bienvenue !"
            description="Renseignez votre employeur."
            illustration={<svg aria-hidden />}
            aside={<div data-testid="apercu">Aperçu</div>}
          >
            <p>Contenu de l&apos;étape</p>
          </OnboardingStep>,
        );

        expect(screen.getByRole('heading', { level: 1, name: 'Bienvenue !' })).toBeTruthy();
        expect(screen.getByText('Renseignez votre employeur.')).toBeTruthy();
        expect(container.querySelector('svg')).not.toBeNull();

        const progress = screen.getByRole('progressbar', { name: 'Étape 2 sur 7 : Statut légal' });
        expect(progress.getAttribute('aria-valuenow')).toBe('2');
        expect(progress.getAttribute('aria-valuemax')).toBe('7');

        expect(screen.getByText('Contenu de l\'étape')).toBeTruthy();
        expect(screen.getByTestId('apercu')).toBeTruthy();
        expect(container.innerHTML).not.toMatch(RAW_PALETTE);
      } finally {
        cleanup();
      }
    });
  });

  describe('Scenario: un accueil sans étapes', () => {
    it('Given un onboarding sans parcours, Then il garde l\'illustration mais n\'affiche aucune barre de progression', () => {
      try {
        const { container } = render(
          <OnboardingStep title="Bienvenue !" illustration={<svg aria-hidden />}>
            <p>Formulaire</p>
          </OnboardingStep>,
        );

        expect(container.querySelector('svg')).not.toBeNull();
        expect(screen.queryByRole('progressbar')).toBeNull();
      } finally {
        cleanup();
      }
    });
  });

});
