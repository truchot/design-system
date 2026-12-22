import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { CategorySelect } from '../category-select';

const categories = [
  { id: 'membres', label: 'Membres' },
  { id: 'integrations', label: 'Intégrations' },
];

describe('CategorySelect', () => {
  it('nomme le champ par son titre et montre la catégorie sélectionnée', () => {
    render(<CategorySelect title="Réglages" categories={categories} selectedId="integrations" onSelect={() => undefined} />);
    expect(screen.getByRole('combobox', { name: 'Réglages' })).toHaveTextContent('Intégrations');
  });

  it('rend la catégorie choisie', async () => {
    Element.prototype.scrollIntoView ??= () => undefined;
    Element.prototype.hasPointerCapture ??= () => false;
    Element.prototype.releasePointerCapture ??= () => undefined;
    const onSelect = vi.fn();
    render(<CategorySelect categories={categories} selectedId="membres" onSelect={onSelect} />);
    await act(async () => {
      fireEvent.keyDown(screen.getByRole('combobox', { name: 'Catégories' }), { key: 'Enter' });
    });
    await act(async () => {
      fireEvent.keyDown(screen.getByRole('option', { name: 'Intégrations' }), { key: 'Enter' });
    });
    expect(onSelect).toHaveBeenCalledWith('integrations');
  });
});
