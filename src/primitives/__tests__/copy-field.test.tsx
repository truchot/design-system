/**
 * CopyField — un clic copie la valeur, le bouton le confirme puis revient ;
 * sans valeur, rien à copier.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { CopyField } from '../copy-field';

const LINK = 'https://app.exemple.fr/api/agenda/secret.ics';

describe('CopyField', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('copies the value and says so', async () => {
    const user = userEvent.setup();
    const onCopied = vi.fn();
    render(<CopyField aria-label="Lien" value={LINK} onCopied={onCopied} />);

    await user.click(screen.getByRole('button', { name: 'Copier' }));

    expect(await navigator.clipboard.readText()).toBe(LINK);
    expect(onCopied).toHaveBeenCalledWith(LINK);
    expect(screen.getByRole('button', { name: 'Copié' })).toBeTruthy();
  });

  it('comes back to « Copier » after two seconds', async () => {
    const user = userEvent.setup();
    render(<CopyField aria-label="Lien" value={LINK} />);
    // Seuls les minuteurs sont simulés : la copie (une promesse) se résout normalement.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copier' }));
    });
    expect(screen.getByRole('button', { name: 'Copié' })).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(screen.getByRole('button', { name: 'Copié' })).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('button', { name: 'Copier' })).toBeTruthy();
  });

  it('is read-only and selects everything on focus', async () => {
    const user = userEvent.setup();
    render(<CopyField aria-label="Lien" value={LINK} />);
    const field = screen.getByLabelText('Lien') as HTMLInputElement;

    await user.click(field);

    expect(field.readOnly).toBe(true);
    expect(field.selectionStart).toBe(0);
    expect(field.selectionEnd).toBe(LINK.length);
  });

  it('cannot copy an empty value', () => {
    render(<CopyField aria-label="Lien" value="" placeholder="Préparation du lien…" />);

    expect((screen.getByRole('button', { name: 'Copier' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
