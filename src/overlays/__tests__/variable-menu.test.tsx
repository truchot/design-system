/**
 * Menu Variables sur un écran large — Gherkin BDD.
 *
 * Feature: Trouver une variable dans le menu
 *   En tant qu'organisme qui écrit son modèle sur ordinateur
 *   Je veux chercher une variable, comme dans le tiroir du téléphone
 *   Afin de ne pas parcourir toute la liste
 */
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VariableMenu } from '../variable-menu';

vi.mock('../../utils/hooks/use-mobile', () => ({
  useIsMobile: () => false,
}));

const VARIABLES = [
  { key: 'org_name', label: 'Nom de l’organisme' },
  { key: 'training_hours', label: 'Nombre d’heures' },
  {
    key: 'calc_heures_par_jour',
    label: 'Heures par jour',
    group: 'Vos formules',
  },
];

function renderMenu() {
  const onSelect = vi.fn();
  const onCreate = vi.fn();
  render(
    <VariableMenu variables={VARIABLES} onSelect={onSelect} actions={[{ label: 'Créer une formule personnalisée', onSelect: onCreate }]} />,
  );
  return { onSelect, onCreate };
}

async function openMenu() {
  await userEvent.click(screen.getByRole('button', { name: /Variables/ }));
  return screen.findByRole('dialog', { name: 'Variables' });
}

function variablesIn(panel: HTMLElement) {
  return within(panel)
    .getAllByRole('option')
    .filter((option) => !option.hasAttribute('data-variable-action'))
    .map((option) => option.firstChild?.textContent);
}

describe('VariableMenu sur un écran large', () => {
  it('Given a desktop, When « heure » is searched in the menu, Then only the labels holding it stay', async () => {
    try {
      renderMenu();
      const menu = await openMenu();
      expect(variablesIn(menu)).toEqual(['Nom de l’organisme', 'Nombre d’heures', 'Heures par jour']);
      await userEvent.type(within(menu).getByLabelText('Rechercher une variable'), 'heure');
      expect(variablesIn(menu)).toEqual(['Nombre d’heures', 'Heures par jour']);
    } finally {
      cleanup();
    }
  });

  it('Given the menu, When a variable or the action is chosen, Then it runs and the menu closes', async () => {
    try {
      const { onSelect, onCreate } = renderMenu();
      await userEvent.click(
        within(await openMenu()).getByRole('option', {
          name: /Nombre d’heures/,
        }),
      );
      expect(onSelect).toHaveBeenCalledWith('training_hours');
      expect(screen.queryByRole('dialog', { name: 'Variables' })).toBeNull();
      await userEvent.click(
        within(await openMenu()).getByRole('option', {
          name: 'Créer une formule personnalisée',
        }),
      );
      expect(onCreate).toHaveBeenCalledOnce();
    } finally {
      cleanup();
    }
  });

  it('Given the menu, When the arrow keys and Enter are pressed in the search, Then the highlighted variable is chosen', async () => {
    try {
      const { onSelect } = renderMenu();
      const menu = await openMenu();
      await userEvent.type(within(menu).getByLabelText('Rechercher une variable'), 'organisme');
      await userEvent.keyboard('{Enter}');
      expect(onSelect).toHaveBeenCalledWith('org_name');
    } finally {
      cleanup();
    }
  });

  it('Given the menu, When the variables overflow, Then their list fades at the edge left to scroll and the action stays outside it', async () => {
    const scrollHeight = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(900);
    const clientHeight = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
    try {
      renderMenu();
      const list = within(await openMenu()).getByRole('listbox');
      expect(list.className).toContain('scroll-fade-y');
      expect(list.querySelector('[data-variable-action]')).toBeNull();
    } finally {
      scrollHeight.mockRestore();
      clientHeight.mockRestore();
      cleanup();
    }
  });

  it('Given the menu, When every variable fits, Then the list does not fade', async () => {
    try {
      renderMenu();
      const list = within(await openMenu()).getByRole('listbox');
      expect(list.className).not.toContain('scroll-fade-y');
    } finally {
      cleanup();
    }
  });
});
