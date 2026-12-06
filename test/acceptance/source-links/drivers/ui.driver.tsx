import React, { type ComponentType } from 'react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';
import * as designSystem from '../../../../src';
import type { ShownSource, Source, SourceLinksDriver } from '../source-links.driver';

// Layer 3, on screen — the design system's SourceLinks, rendered in jsdom.
// jsdom computes no Tailwind styles: the driver reads the utilities on the link
// and resolves them against the design tokens (`css/tokens.css`).

const TOKENS = readFileSync(path.resolve(__dirname, '../../../../src/css/tokens.css'), 'utf8');

/** Light-theme value of a custom property: the first declaration, in `:root`. */
function token(name: string): string | null {
  const match = TOKENS.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'm'));
  return match ? match[1].trim() : null;
}

function lightness(colorToken: string): number | null {
  const value = token(`--${colorToken}`);
  const match = value?.match(/^oklch\(\s*([\d.]+)/);
  return match ? Number(match[1]) : null;
}

function classes(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(/\s+/).filter(Boolean);
}

/** `scale-[0.97]` or `scale-(--motion-…)` after `active:`, resolved to a number. */
function activeScale(classList: string[]): number | null {
  for (const cls of classList) {
    const literal = cls.match(/^active:scale-\[([\d.]+)\]$/);
    if (literal) return Number(literal[1]);
    const variable = cls.match(/^active:scale-\((--[\w-]+)\)$/);
    if (variable) {
      const value = token(variable[1]);
      return value === null ? null : Number(value);
    }
  }
  return null;
}

type SourceLinksComponent = ComponentType<{ sources: Source[] }>;

export class UiSourceLinksDriver implements SourceLinksDriver {
  async show(sources: Source[]): Promise<void> {
    const SourceLinks = (designSystem as Record<string, unknown>).SourceLinks as SourceLinksComponent | undefined;
    if (SourceLinks) render(<SourceLinks sources={sources} />);
  }

  private link(name: string): HTMLElement | null {
    return screen.queryByRole('link', { name: new RegExp(name) });
  }

  async links(): Promise<ShownSource[]> {
    return screen.queryAllByRole('link').map((a) => {
      const rel = (a.getAttribute('rel') ?? '').split(/\s+/);
      return {
        name: a.textContent?.trim() ?? '',
        href: a.getAttribute('href') ?? '',
        opensInANewTabWithoutOpener:
          a.getAttribute('target') === '_blank' && rel.includes('noopener') && rel.includes('noreferrer'),
      };
    });
  }

  async inlinePaddingInSpacingUnits(name: string): Promise<number | null> {
    const link = this.link(name);
    if (!link) return null;
    const list = classes(link);
    const pick = (prefix: string) =>
      list.map((cls) => cls.match(new RegExp(`^${prefix}-([\\d.]+)$`))).find(Boolean)?.[1];
    const value = pick('px') ?? pick('p');
    return value === undefined ? null : Number(value);
  }

  async backgroundLightness(name: string): Promise<{ rest: number | null; hover: number | null }> {
    const link = this.link(name);
    if (!link) return { rest: null, hover: null };
    const list = classes(link);
    const rest = list.map((cls) => cls.match(/^bg-([\w-]+)$/)).find(Boolean)?.[1];
    const hover = list.map((cls) => cls.match(/^hover:bg-([\w-]+)$/)).find(Boolean)?.[1];
    return { rest: rest ? lightness(rest) : null, hover: hover ? lightness(hover) : null };
  }

  async pressedScale(name: string): Promise<number | null> {
    const link = this.link(name);
    return link ? activeScale(classes(link)) : null;
  }

  async buttonPressedScale(): Promise<number | null> {
    return activeScale(designSystem.buttonVariants().split(/\s+/));
  }

  async close(): Promise<void> {
    cleanup();
  }
}
