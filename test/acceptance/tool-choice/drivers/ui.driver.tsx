import React, { type ComponentType } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as designSystem from '../../../../src';
import type { ToolChoiceDriver, ToolOffered } from '../tool-choice.driver';

// Layer 3, on screen — the design system's ToolChoiceGrid and
// ToolChoiceEmptyState, rendered in jsdom. Each card is a checkbox named by
// the label it carries.

type Grid = ComponentType<{ tools: ToolOffered[]; selectedKey: string; onSelect: (key: string) => void }>;
type EmptyState = ComponentType<{ title: string; description: string; illustration?: React.ReactNode }>;

function component<T>(name: string): T | undefined {
  return (designSystem as Record<string, unknown>)[name] as T | undefined;
}

export class UiToolChoiceDriver implements ToolChoiceDriver {
  private reported: string | null = null;

  async showCards(tools: ToolOffered[], chosen: string): Promise<void> {
    const ToolChoiceGrid = component<Grid>('ToolChoiceGrid');
    if (ToolChoiceGrid) render(<ToolChoiceGrid tools={tools} selectedKey={chosen} onSelect={(key) => (this.reported = key)} />);
  }

  private cardList(): Array<{ label: string; checkbox: HTMLElement }> {
    return [...document.querySelectorAll<HTMLElement>('[role="checkbox"]')].flatMap((checkbox) => {
      const label = checkbox.id ? document.querySelector(`label[for="${CSS.escape(checkbox.id)}"]`) : null;
      return label ? [{ label: label.textContent?.trim() ?? '', checkbox }] : [];
    });
  }

  async cards(): Promise<string[]> {
    return this.cardList().map((card) => card.label);
  }

  async hasCardNamed(name: string): Promise<boolean> {
    return screen.queryAllByRole('checkbox', { name }).length === 1;
  }

  async chosen(): Promise<string | null> {
    return this.cardList().find((card) => card.checkbox.getAttribute('aria-checked') === 'true')?.label ?? null;
  }

  async click(label: string): Promise<string | null> {
    const card = this.cardList().find((candidate) => candidate.label === label);
    if (!card) return null;
    this.reported = null;
    fireEvent.click(card.checkbox);
    return this.reported;
  }

  async showEmptyState(title: string, description: string): Promise<void> {
    const ToolChoiceEmptyState = component<EmptyState>('ToolChoiceEmptyState');
    if (ToolChoiceEmptyState) render(<ToolChoiceEmptyState title={title} description={description} illustration={<svg aria-hidden />} />);
  }

  async emptyState(): Promise<{ title: string | null; description: string | null; mascot: boolean }> {
    const root = document.querySelector('[data-slot="tool-choice-empty-state"]');
    return {
      title: root?.querySelector('[data-slot="item-title"]')?.textContent?.trim() ?? null,
      description: root?.querySelector('[data-slot="item-description"]')?.textContent?.trim() ?? null,
      mascot: Boolean(root?.querySelector('svg')),
    };
  }

  async close(): Promise<void> {
    cleanup();
    this.reported = null;
  }
}
