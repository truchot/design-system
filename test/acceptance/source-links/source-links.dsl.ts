import { expect } from 'vitest';
import type { Source, SourceLinksDriver } from './source-links.driver';
import { driverFromEnv } from './drivers';

// Layer 2 — the vocabulary of the sources cited by a card.

export const ANNUAIRE: Source = {
  name: 'Annuaire des entreprises',
  href: 'https://annuaire-entreprises.data.gouv.fr/etablissement/91841994600010',
};
export const PAPPERS: Source = { name: 'Pappers', href: 'https://www.pappers.fr/entreprise/918419946' };

export class SourceLinksDsl {
  constructor(private readonly driver: SourceLinksDriver) {}

  async theCardCites(sources: Source[]): Promise<void> {
    await this.driver.show(sources);
  }

  async theReaderSeesTheSources(sources: Source[]): Promise<void> {
    const links = await this.driver.links();
    expect(links.map(({ name, href }) => ({ name, href }))).toEqual(sources);
  }

  async eachSourceOpensInANewTab(): Promise<void> {
    const links = await this.driver.links();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link.opensInANewTabWithoutOpener, link.name).toBe(true);
  }

  async theSourceHasInlinePadding(source: Source, spacingUnits: number): Promise<void> {
    expect(await this.driver.inlinePaddingInSpacingUnits(source.name)).toBe(spacingUnits);
  }

  async theSourceDarkensOnHover(source: Source): Promise<void> {
    const { rest, hover } = await this.driver.backgroundLightness(source.name);
    expect(rest, 'fond au repos').not.toBeNull();
    expect(hover, 'fond au survol').not.toBeNull();
    // Plus soutenu, mais à peine : un gris, pas un contraste de bouton plein.
    expect(hover!).toBeLessThan(rest!);
    expect(rest! - hover!).toBeLessThanOrEqual(0.06);
  }

  async theSourceShrinksWhenPressedLikeAButton(source: Source): Promise<void> {
    const pressed = await this.driver.pressedScale(source.name);
    const button = await this.driver.buttonPressedScale();
    expect(pressed).not.toBeNull();
    expect(pressed!).toBeLessThan(1);
    expect(pressed).toBe(button);
  }
}

export async function withSourceLinks(scenario: (app: SourceLinksDsl) => Promise<void>): Promise<void> {
  const driver = driverFromEnv();
  try {
    await scenario(new SourceLinksDsl(driver));
  } finally {
    await driver.close();
  }
}
