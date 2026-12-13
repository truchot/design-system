/**
 * LanguageSwitcher — un composant d'affichage : un bouton globe + code qui
 * ouvre la liste des langues reçues, chacune dans sa propre langue, et dit
 * laquelle la personne choisit.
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
  it('montre le code de la langue courante, et la nomme pour les lecteurs d’écran', () => {
    render(<LanguageSwitcher locales={['fr', 'en', 'pt-BR']} value="pt-BR" onValueChange={vi.fn()} label="Language" />);

    const trigger = screen.getByRole('button', { name: /^Language : Português/ });
    expect(trigger.textContent).toContain('PT');
  });

  it('ouvre la seule liste des langues, la courante cochée, chacune avec son lang', async () => {
    render(<LanguageSwitcher locales={['fr', 'en']} value="en" onValueChange={vi.fn()} label="Language" />);

    await userEvent.click(screen.getByRole('button', { name: 'Language : English' }));

    const english = await screen.findByRole('menuitemradio', { name: 'English' });
    expect(english.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('menuitemradio', { name: 'Français' }).getAttribute('lang')).toBe('fr');
    expect(screen.getByRole('menu', { name: 'Language : English' })).toBeTruthy();
    expect(screen.queryByText('Language')).toBeNull();
  });

  it('annonce la langue choisie, jamais la langue courante', async () => {
    const onValueChange = vi.fn();
    render(<LanguageSwitcher locales={['fr', 'en']} value="fr" onValueChange={onValueChange} label="Langue" />);

    await userEvent.click(screen.getByRole('button', { name: 'Langue : Français' }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Français' }));
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Langue : Français' }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'English' }));
    expect(onValueChange).toHaveBeenCalledWith('en');
  });

  it('prend un nom donné par l’application à la place du nom de la langue', async () => {
    render(<LanguageSwitcher locales={['fr', 'en']} value="fr" onValueChange={vi.fn()} label="Langue" names={{ en: 'English (UK)' }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Langue : Français' }));
    expect(await screen.findByRole('menuitemradio', { name: 'English (UK)' })).toBeTruthy();
  });
});
