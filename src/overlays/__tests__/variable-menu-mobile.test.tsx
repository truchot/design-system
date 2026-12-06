/**
 * Menu Variables sur téléphone — Gherkin BDD.
 *
 * Feature: Trouver une variable sur un petit écran
 *   En tant qu'organisme qui écrit son modèle sur téléphone
 *   Je veux les variables dans un tiroir, avec une recherche
 *   Afin de ne pas parcourir un long menu du bout du doigt
 */
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VariableMenu } from '../variable-menu';

vi.mock('../../utils/hooks/use-mobile', () => ({
  useIsMobile: () => true,
}));

const VARIABLES = [
  { key: 'org_name', label: 'Nom de l’organisme' },
  { key: 'training_hours', label: 'Nombre d’heures' },
  { key: 'calc_heures_par_jour', label: 'Heures par jour', group: 'Vos formules' },
];

function renderMenu() {
  const onSelect = vi.fn();
  const onCreate = vi.fn();
  render(
    <VariableMenu variables={VARIABLES} onSelect={onSelect} actions={[{ label: 'Créer une formule personnalisée', onSelect: onCreate }]} showKeys />,
  );
  return { onSelect, onCreate };
}

/** The labels of the variables listed, the actions aside. */
function variablesIn(panel: HTMLElement) {
  return within(panel)
    .getAllByRole('option')
    .filter((option) => !option.hasAttribute('data-variable-action'))
    .map((option) => option.firstChild?.textContent);
}

async function openDrawer() {
  await userEvent.click(screen.getByRole('button', { name: /Variables/ }));
  return screen.findByRole('dialog', { name: 'Variables' });
}

describe('VariableMenu sur téléphone', () => {
  it('Given a phone, When « Variables » is tapped, Then a drawer lists the actions and every variable by section', async () => {
    try {
      renderMenu();
      const drawer = await openDrawer();
      expect(within(drawer).getByRole('option', { name: 'Créer une formule personnalisée' })).toBeTruthy();
      expect(variablesIn(drawer)).toEqual([
        'Nom de l’organisme',
        'Nombre d’heures',
        'Heures par jour',
      ]);
      expect(within(drawer).getByText('Vos formules')).toBeTruthy();
    } finally {
      cleanup();
    }
  });

  it('Given the drawer, When « heure » is searched, Then only the labels holding it stay, accents and case aside', async () => {
    try {
      renderMenu();
      const drawer = await openDrawer();
      await userEvent.type(within(drawer).getByLabelText('Rechercher une variable'), 'HEURE');
      expect(variablesIn(drawer)).toEqual([
        'Nombre d’heures',
        'Heures par jour',
      ]);
      await userEvent.type(within(drawer).getByLabelText('Rechercher une variable'), 'xyz');
      expect(within(drawer).getByText('Aucune variable ne correspond.')).toBeTruthy();
    } finally {
      cleanup();
    }
  });

  it('Given the drawer, When a variable or an action is chosen, Then it runs and the drawer closes', async () => {
    try {
      const { onSelect, onCreate } = renderMenu();
      await userEvent.click(within(await openDrawer()).getByRole('option', { name: /Nombre d’heures/ }));
      expect(onSelect).toHaveBeenCalledWith('training_hours');
      expect(screen.queryByRole('dialog', { name: 'Variables' })).toBeNull();
      await userEvent.click(within(await openDrawer()).getByRole('option', { name: 'Créer une formule personnalisée' }));
      expect(onCreate).toHaveBeenCalledOnce();
      expect(screen.queryByRole('dialog', { name: 'Variables' })).toBeNull();
    } finally {
      cleanup();
    }
  });
});
