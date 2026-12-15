import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { OutlineEditor, type OutlineEditorLabels, type OutlineEditorProps, type OutlineGroup } from '../index';

const labels: OutlineEditorLabels = {
  groupTitle: 'Titre du module',
  itemTitle: "Titre de l'activité",
  addGroup: 'Ajouter un module',
  addItem: 'Ajouter une activité',
  dragGroup: (t) => `Déplacer le module « ${t} »`,
  dragItem: (t) => `Déplacer l'activité « ${t} »`,
  groupActions: (t) => `Actions du module « ${t} »`,
  itemActions: (t) => `Actions de l'activité « ${t} »`,
  moveUp: 'Monter',
  moveDown: 'Descendre',
  moveTo: 'Déplacer vers',
  moveToGroup: (t) => `« ${t} »`,
  deleteGroup: 'Supprimer le module',
  deleteItem: "Supprimer l'activité",
  confirmDelete: 'Supprimer',
  cancel: 'Annuler',
};

const groups: OutlineGroup[] = [
  { id: 'm1', title: 'Accueil', items: [{ id: 'a1', title: 'Tour de table' }, { id: 'a2', title: 'Objectifs' }] },
  { id: 'm2', title: 'Pratique', items: [] },
];

function setup(extra: Partial<OutlineEditorProps> = {}) {
  const handlers = {
    onAddGroup: vi.fn(),
    onAddItem: vi.fn(),
    onRenameGroup: vi.fn(),
    onRenameItem: vi.fn(),
    onMoveGroup: vi.fn(),
    onMoveItem: vi.fn(),
    onDeleteGroup: vi.fn(),
    onDeleteItem: vi.fn(),
  };
  render(<OutlineEditor id="plan" groups={groups} labels={labels} {...handlers} {...extra} />);
  return handlers;
}

async function choose(menu: string, item: string) {
  await userEvent.click(screen.getByRole('button', { name: menu }));
  await userEvent.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: item }));
}

describe('OutlineEditor', () => {
  it('shows each group with its elements, in order', () => {
    setup({ emptyGroup: 'Aucune activité' });
    const titles = screen.getAllByRole('textbox').map((input) => (input as HTMLInputElement).value);
    expect(titles).toEqual(['Accueil', 'Tour de table', 'Objectifs', 'Pratique']);
    expect(screen.getByText('Aucune activité')).toBeInTheDocument();
  });

  it('renames on Enter, keeps the title on Escape or when emptied', async () => {
    const { onRenameItem } = setup();
    const field = screen.getAllByLabelText("Titre de l'activité")[0];
    await userEvent.clear(field);
    await userEvent.type(field, 'Brise-glace{Enter}');
    expect(onRenameItem).toHaveBeenCalledWith('a1', 'Brise-glace');

    const other = screen.getAllByLabelText("Titre de l'activité")[1];
    await userEvent.type(other, ' finaux{Escape}');
    expect(onRenameItem).toHaveBeenCalledTimes(1);
    expect(other).toHaveValue('Objectifs');

    fireEvent.change(other, { target: { value: '   ' } });
    fireEvent.blur(other);
    expect(onRenameItem).toHaveBeenCalledTimes(1);
  });

  it('moves from the menus: up, down, to another group', async () => {
    const { onMoveItem, onMoveGroup } = setup();
    await choose("Actions de l'activité « Objectifs »", 'Monter');
    expect(onMoveItem).toHaveBeenLastCalledWith('a2', 'm1', 0);
    await choose("Actions de l'activité « Tour de table »", '« Pratique »');
    expect(onMoveItem).toHaveBeenLastCalledWith('a1', 'm2', 0);
    await choose('Actions du module « Accueil »', 'Descendre');
    expect(onMoveGroup).toHaveBeenLastCalledWith('m1', 1);
  });

  it('asks before deleting a group when the application wants it', async () => {
    const { onDeleteGroup } = setup({
      confirmGroupDeletion: (g) => ({ title: `Supprimer « ${g.title} » ?`, description: `${g.items.length} activités` }),
    });
    await choose('Actions du module « Accueil »', 'Supprimer le module');
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Supprimer « Accueil » ?');
    expect(onDeleteGroup).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }));
    expect(onDeleteGroup).toHaveBeenCalledWith('m1');
  });

  it('offers « Supprimer » only where the application allows it', async () => {
    setup({ canDeleteItem: (_item, group) => group.items.length > 1, canDeleteGroup: () => false });
    await userEvent.click(screen.getByRole('button', { name: 'Actions du module « Accueil »' }));
    expect(within(screen.getByRole('menu')).queryByRole('menuitem', { name: 'Supprimer le module' })).toBeNull();
  });

  it('adds groups and elements, and shows what the application puts beside and under an element', async () => {
    const { onAddGroup, onAddItem } = setup({
      groupMeta: (g) => `${g.items.length} activités`,
      itemTrailing: (item) => <span>{item.id === 'a1' ? '30 min' : '1 h'}</span>,
      itemDetails: (item) => (item.id === 'a1' ? <p>Chacun se présente</p> : null),
      itemAttributes: (item) => ({ 'data-activite': item.title }),
    });
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter un module' }));
    await userEvent.click(screen.getAllByRole('button', { name: 'Ajouter une activité' })[1]);
    expect(onAddGroup).toHaveBeenCalled();
    expect(onAddItem).toHaveBeenCalledWith('m2');
    expect(screen.getByText('2 activités')).toBeInTheDocument();
    expect(screen.getByText('30 min')).toBeInTheDocument();
    expect(screen.getByText('Chacun se présente')).toBeInTheDocument();
    expect(document.querySelector('[data-activite="Objectifs"]')).not.toBeNull();
  });
});
