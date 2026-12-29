/**
 * Tabs : un onglet qui a le focus se signale comme un champ ou un bouton, par
 * un seul contour.
 */

import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Input } from '../../primitives/input';
import { Tabs, TabsList, TabsTrigger } from '../tabs';

const focusClassesOf = (element: HTMLElement) => [...element.classList].filter((name) => name.startsWith('focus-visible:'));

describe('Tabs', () => {
  it('shows one outline on the focused tab: the ring of the fields, no border nor outline of its own', () => {
    render(
      <>
        <Tabs defaultValue="chapters">
          <TabsList>
            <TabsTrigger value="chapters">Chapitres</TabsTrigger>
            <TabsTrigger value="transcript">Transcription</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input aria-label="Titre" />
      </>,
    );
    const field = screen.getByLabelText('Titre');
    for (const tab of screen.getAllByRole('tab')) {
      const focus = focusClassesOf(tab);
      expect(focus.filter((name) => /:(border|outline)/.test(name))).toEqual([]);
      expect(tab).toHaveClass('outline-none');
      // No gap: it would draw a second line, in the page's colour, inside the row.
      expect(focus.filter((name) => /:ring-offset/.test(name))).toEqual(['focus-visible:ring-offset-0']);
      expect(focus.filter((name) => /:ring-(?!offset)/.test(name))).toEqual(focusClassesOf(field).filter((name) => /:ring-(?!offset)/.test(name)));
    }
  });

  it('keeps the outline of the focused tab over the tab beside it', () => {
    render(
      <Tabs defaultValue="chapters">
        <TabsList>
          <TabsTrigger value="transcript">Transcription</TabsTrigger>
          <TabsTrigger value="chapters">Chapitres</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(screen.getByRole('tab', { name: 'Transcription' })).toHaveClass('relative', 'focus-visible:z-10');
  });
});
