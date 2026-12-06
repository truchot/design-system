import React, { type ComponentType } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as designSystem from '../../../../src';
import type { ButtonPlacement, ToolRequestCalloutDriver, Viewport } from '../tool-request-callout.driver';

// Layer 3, on screen — the design system's ToolRequestCallout, rendered in jsdom.
// jsdom computes no Tailwind styles: the driver reads the flex utilities of the
// callout and applies the `sm:` overrides for the desktop width.

type ToolRequestCalloutComponent = ComponentType<{ onRequest: () => void }>;

function classes(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(/\s+/).filter(Boolean);
}

/** Flex direction of an element at that width, from its utilities (mobile first). */
function direction(element: Element, viewport: Viewport): 'row' | 'column' | null {
  const list = classes(element);
  if (!list.includes('flex')) return null;
  const at = (prefix: string): 'row' | 'column' | undefined => {
    if (list.includes(`${prefix}flex-col`)) return 'column';
    if (list.includes(`${prefix}flex-row`)) return 'row';
    return undefined;
  };
  const base = at('') ?? 'row';
  return viewport === 'desktop' ? (at('sm:') ?? base) : base;
}

export class UiToolRequestCalloutDriver implements ToolRequestCalloutDriver {
  private requests = 0;

  async show(): Promise<void> {
    const Callout = (designSystem as Record<string, unknown>).ToolRequestCallout as
      | ToolRequestCalloutComponent
      | undefined;
    if (Callout) render(<Callout onRequest={() => (this.requests += 1)} />);
  }

  private callout(): HTMLElement | null {
    return document.querySelector<HTMLElement>('[data-slot="tool-request-callout"]');
  }

  private button(): HTMLElement | null {
    return screen.queryByRole('button', { name: 'Faire une demande' });
  }

  async title(): Promise<string | null> {
    return this.callout()?.querySelector('[data-slot="item-title"]')?.textContent?.trim() ?? null;
  }

  async buttonLabel(): Promise<string | null> {
    return this.button()?.textContent?.trim() ?? null;
  }

  async pressButton(): Promise<boolean> {
    const button = this.button();
    if (!button) return false;
    const before = this.requests;
    fireEvent.click(button);
    return this.requests > before;
  }

  async buttonPlacement(viewport: Viewport): Promise<ButtonPlacement | null> {
    const callout = this.callout();
    if (!callout || !this.button()) return null;
    const dir = direction(callout, viewport);
    if (dir === null) return null;
    return dir === 'column' ? 'below' : 'beside';
  }

  async close(): Promise<void> {
    cleanup();
  }
}
