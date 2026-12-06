import { expect } from 'vitest';
import type { EmailBlock, EmailBlockToolbarDriver } from './block-toolbar.driver';
import { driverFromEnv } from './drivers';

// Layer 2 — the vocabulary of the e-mail editor's block toolbar.

export const p = (text: string): EmailBlock => ({ type: 'paragraph', text });
export const heading = (text: string): EmailBlock => ({ type: 'heading', text });
export const button = (text: string): EmailBlock => ({ type: 'button', text });
export const bullets = (...items: string[]): EmailBlock => ({ type: 'bullet-list', items });
export const numbers = (...items: string[]): EmailBlock => ({ type: 'numbered-list', items });

export class EmailBlockToolbarDsl {
  constructor(private readonly driver: EmailBlockToolbarDriver) {}

  async anEmailMadeOf(blocks: EmailBlock[]): Promise<void> {
    await this.driver.open(blocks, 'newsletter');
  }

  async anEmailWithImagesMadeOf(blocks: EmailBlock[]): Promise<void> {
    await this.driver.open(blocks, 'newsletter-with-images');
  }

  async aSystemEmailWithoutLinkAddressMadeOf(blocks: EmailBlock[]): Promise<void> {
    await this.driver.open(blocks, 'system-email-without-link');
  }

  async theBlockSelectorOffers(labels: string[]): Promise<void> {
    expect(await this.driver.blockTypes()).toEqual(labels);
  }

  async theBlockTypeShownIs(label: string): Promise<void> {
    expect(await this.driver.activeBlockType()).toBe(label);
  }

  async theToolbarHasNoTool(label: string): Promise<void> {
    expect(await this.driver.toolbarTools()).not.toContain(label);
  }

  async theWriterChoosesTheBlockType(label: string): Promise<void> {
    expect(await this.driver.chooseBlockType(label)).toBe(true);
  }

  async theButtonFormProposesTheText(text: string): Promise<void> {
    expect(await this.driver.buttonFormText()).toBe(text);
  }

  async theWriterGivesTheButtonLink(href: string): Promise<void> {
    expect(await this.driver.confirmButtonForm(href)).toBe(true);
  }

  async theWriterCancelsTheButtonForm(): Promise<void> {
    expect(await this.driver.cancelButtonForm()).toBe(true);
  }

  async theButtonLeadsTo(text: string, href: string): Promise<void> {
    expect(await this.driver.buttonLink(text)).toBe(href);
  }

  async theWriterWritesIn(text: string): Promise<void> {
    expect(await this.driver.writeIn(text), `a block reads « ${text} »`).toBe(true);
  }

  async theToolbarReadsInSegments(segments: string[]): Promise<void> {
    expect(await this.driver.toolbarSegments()).toEqual(segments);
  }

  async theBlockCannotMove(direction: 'up' | 'down'): Promise<void> {
    expect(await this.driver.canMove(direction)).toBe(false);
  }

  async theWriterMovesTheBlock(direction: 'up' | 'down'): Promise<void> {
    expect(await this.driver.canMove(direction)).toBe(true);
    await this.driver.move(direction);
  }

  async theWriterChoosesInTheBlockMenu(label: string): Promise<void> {
    await this.driver.chooseInBlockMenu(label);
  }

  async theMoreFormattingMenuOffers(labels: string[]): Promise<void> {
    expect(await this.driver.moreFormattingTools()).toEqual(labels);
  }

  async theEmailReads(blocks: EmailBlock[]): Promise<void> {
    expect(await this.driver.blocks()).toEqual(blocks);
  }
}

export async function withEmailEditor(scenario: (app: EmailBlockToolbarDsl) => Promise<void>): Promise<void> {
  const driver = driverFromEnv();
  try {
    await scenario(new EmailBlockToolbarDsl(driver));
  } finally {
    await driver.close();
  }
}
