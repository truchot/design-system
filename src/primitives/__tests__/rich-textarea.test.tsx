/**
 * RichTextarea — un champ de texte long avec TipTap : gras, italique, titres et
 * listes, sans écrire de Markdown. La valeur reste du Markdown, comme celle que
 * le MCP écrit et que le PDF met en forme.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { RichTextarea } from '../rich-textarea';

describe('RichTextarea', () => {
  it('Étant donné une valeur en Markdown, alors elle s’affiche mise en forme, sans symboles', async () => {
    render(<RichTextarea aria-label="Prérequis" value={'- **Poste de travail** : ordinateur récent'} onChange={() => undefined} />);

    const editor = await screen.findByRole('textbox', { name: 'Prérequis' });
    await waitFor(() => expect(editor.querySelector('ul li strong')?.textContent).toBe('Poste de travail'));
    expect(editor.textContent).not.toContain('**');
  });

  it('Étant donné le champ, alors la barre propose gras, italique, titre, liste à puces et liste numérotée', async () => {
    render(<RichTextarea aria-label="Prérequis" value="" onChange={() => undefined} />);

    const toolbar = await screen.findByRole('toolbar', { name: 'Mise en forme' });
    for (const name of ['Gras', 'Italique', 'Titre', 'Liste à puces', 'Liste numérotée']) {
      expect(toolbar.querySelector(`[aria-label="${name}"]`), name).not.toBeNull();
    }
  });

  it('Étant donné un paragraphe, quand on clique « Liste à puces », alors la valeur devient une liste en Markdown', async () => {
    const onChange = vi.fn();
    render(<RichTextarea aria-label="Prérequis" value="Bases en informatique" onChange={onChange} />);

    await screen.findByRole('textbox', { name: 'Prérequis' });
    await userEvent.click(await screen.findByRole('button', { name: 'Liste à puces' }));

    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith('- Bases en informatique'));
  });
});
