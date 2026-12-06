/**
 * Raccourci clavier de la sidebar — Gherkin BDD.
 *
 * Feature: Ctrl/Cmd+B ne replie plus la sidebar
 *   En tant qu'utilisateur
 *   Je veux que Ctrl/Cmd+B reste au navigateur et aux éditeurs (gras)
 *   Afin de ne pas replier le menu par accident
 */
import { act, cleanup, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar, SidebarInset, SidebarProvider } from '../sidebar';

vi.mock('../../utils/hooks/use-mobile', () => ({
  useIsMobile: () => false,
}));

function renderSidebar(props: { enableKeyboardShortcut?: boolean } = {}) {
  render(
    <SidebarProvider {...props}>
      <Sidebar>
        <a href="/formations">Formations</a>
      </Sidebar>
      <SidebarInset>
        <p>Contenu</p>
      </SidebarInset>
    </SidebarProvider>
  );
  const state = () => document.querySelector<HTMLElement>('[data-slot="sidebar"][data-state]')?.dataset.state;
  const press = (modifier: 'ctrlKey' | 'metaKey') => {
    const event = new KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true, [modifier]: true });
    act(() => {
      window.dispatchEvent(event);
    });
    return event;
  };
  return { state, press };
}

describe('Raccourci clavier de la sidebar', () => {
  it('Given une sidebar ouverte, When on presse Ctrl+B ou Cmd+B, Then elle reste ouverte et le navigateur garde le raccourci', () => {
    const { state, press } = renderSidebar();
    try {
      expect(state()).toBe('expanded');
      expect(press('ctrlKey').defaultPrevented).toBe(false);
      expect(press('metaKey').defaultPrevented).toBe(false);
      expect(state()).toBe('expanded');
    } finally {
      cleanup();
    }
  });

  it('Given le raccourci activé explicitement, When on presse Ctrl+B, Then la sidebar se replie', () => {
    const { state, press } = renderSidebar({ enableKeyboardShortcut: true });
    try {
      press('ctrlKey');
      expect(state()).toBe('collapsed');
    } finally {
      cleanup();
    }
  });
});
