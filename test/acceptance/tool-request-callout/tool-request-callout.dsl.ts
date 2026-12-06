import { expect } from 'vitest';
import type { ToolRequestCalloutDriver, Viewport } from './tool-request-callout.driver';
import { driverFromEnv } from './drivers';

// Layer 2 — the vocabulary of the callout under a list of tools.

export const MOBILE: Viewport = 'mobile';
export const DESKTOP: Viewport = 'desktop';

export class ToolRequestCalloutDsl {
  constructor(private readonly driver: ToolRequestCalloutDriver) {}

  async theToolListEndsWithTheCallout(): Promise<void> {
    await this.driver.show();
  }

  async theReaderIsAskedWhetherTheirToolIsMissing(): Promise<void> {
    expect(await this.driver.title()).toBe("Votre outil n'est pas dans la liste ?");
    expect(await this.driver.buttonLabel()).toBe('Faire une demande');
  }

  async pressingTheButtonOpensTheRequest(): Promise<void> {
    expect(await this.driver.pressButton()).toBe(true);
  }

  async theButtonSitsBelowTheText(viewport: Viewport): Promise<void> {
    expect(await this.driver.buttonPlacement(viewport)).toBe('below');
  }

  async theButtonSitsBesideTheText(viewport: Viewport): Promise<void> {
    expect(await this.driver.buttonPlacement(viewport)).toBe('beside');
  }
}

export async function withToolRequestCallout(
  scenario: (app: ToolRequestCalloutDsl) => Promise<void>,
): Promise<void> {
  const driver = driverFromEnv();
  try {
    await scenario(new ToolRequestCalloutDsl(driver));
  } finally {
    await driver.close();
  }
}
