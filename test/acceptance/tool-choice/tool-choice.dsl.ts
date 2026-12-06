import { expect } from 'vitest';
import type { ToolChoiceDriver, ToolOffered } from './tool-choice.driver';
import { driverFromEnv } from './drivers';

// Layer 2 — the vocabulary of a person choosing the tool they use.

export class ToolChoiceDsl {
  constructor(private readonly driver: ToolChoiceDriver) {}

  async theToolsAreOffered(tools: ToolOffered[], options: { chosen?: string } = {}): Promise<void> {
    await this.driver.showCards(tools, options.chosen ?? '');
  }

  async eachToolHasItsCard(...labels: string[]): Promise<void> {
    expect(await this.driver.cards()).toEqual(labels);
  }

  async eachCardIsNamedByItsToolAlone(...labels: string[]): Promise<void> {
    for (const label of labels) expect(await this.driver.hasCardNamed(label), `la case « ${label} » porte le seul nom de l’outil`).toBe(true);
  }

  async noToolIsChosen(): Promise<void> {
    expect(await this.driver.chosen()).toBeNull();
  }

  async theChosenToolIs(label: string): Promise<void> {
    expect(await this.driver.chosen()).toBe(label);
  }

  async choosingItReports(label: string, key: string): Promise<void> {
    expect(await this.driver.click(label)).toBe(key);
  }

  async theEmptyStateAsks(title: string, description: string): Promise<void> {
    await this.driver.showEmptyState(title, description);
    expect(await this.driver.emptyState()).toEqual({ title, description, mascot: true });
  }
}

export async function withToolChoice(scenario: (app: ToolChoiceDsl) => Promise<void>): Promise<void> {
  const driver = driverFromEnv();
  try {
    await scenario(new ToolChoiceDsl(driver));
  } finally {
    await driver.close();
  }
}
