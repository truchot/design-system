/**
 * LanguageSwitcher — un composant d'affichage : il montre les langues reçues,
 * chacune dans sa propre langue, et dit laquelle la personne choisit.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { LanguageSwitcher, languageEndonym } from '../language-switcher';

describe('languageEndonym', () => {
  it('nomme chaque langue dans sa propre langue, avec une majuscule', () => {
    expect(languageEndonym('fr')).toBe('Français');
    expect(languageEndonym('en')).toBe('English');
    expect(languageEndonym('de')).toBe('Deutsch');
  });

  it('garde le code quand la langue est inconnue', () => {
    expect(languageEndonym('zz-not-a-locale-')).toBe('ZZ-NOT-A-LOCALE-');
  });
});

describe('LanguageSwitcher', () => {
  it('montre deux langues en boutons, la courante cochée, chacune avec son lang', () => {
    render(<LanguageSwitcher locales={['fr', 'en']} value="en" onValueChange={vi.fn()} label="Language" />);

    const group = screen.getByRole('radiogroup', { name: 'Language' });
    const english = screen.getByRole('radio', { name: 'English' });
    expect(group).toBeTruthy();
    expect(english.getAttribute('aria-checked')).toBe('true');
    expect(english.getAttribute('lang')).toBe('en');
    expect(screen.getByRole('radio', { name: 'Français' }).getAttribute('lang')).toBe('fr');
  });

  it('annonce la langue choisie, jamais la langue courante', async () => {
    const onValueChange = vi.fn();
    render(<LanguageSwitcher locales={['fr', 'en']} value="fr" onValueChange={onValueChange} label="Langue" />);

    await userEvent.click(screen.getByRole('radio', { name: 'Français' }));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('radio', { name: 'English' }));
    expect(onValueChange).toHaveBeenCalledWith('en');
  });

  it('passe à une liste au-delà de trois langues', () => {
    render(<LanguageSwitcher locales={['fr', 'en', 'de', 'es']} value="de" onValueChange={vi.fn()} label="Langue" />);

    const trigger = screen.getByRole('combobox', { name: 'Langue' });
    expect(trigger.textContent).toContain('Deutsch');
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('prend un nom donné par l’application à la place du nom de la langue', () => {
    render(<LanguageSwitcher locales={['fr', 'en']} value="fr" onValueChange={vi.fn()} label="Langue" names={{ en: 'English (UK)' }} />);

    expect(screen.getByRole('radio', { name: 'English (UK)' })).toBeTruthy();
  });
});
