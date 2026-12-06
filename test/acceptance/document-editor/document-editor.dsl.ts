import { expect } from 'vitest';
import type { DocumentEditorDriver, DocumentSetup } from './document-editor.driver';
import { driverFromEnv } from './drivers';

// Layer 2 — the vocabulary of an application that embeds the document editor.

export class DocumentEditorDsl {
  constructor(private readonly driver: DocumentEditorDriver) {}

  async aDocument(setup: DocumentSetup): Promise<void> {
    await this.driver.open(setup);
  }

  async theLogoBlockShowsTheImage(url: string): Promise<void> {
    expect(await this.driver.logoImage()).toBe(url);
  }

  async theLogoBlockShowsTheExample(text: string): Promise<void> {
    expect(await this.driver.logoImage()).toBeNull();
    expect(await this.driver.logoExample()).toBe(text);
  }

  async theLogoBlockIsCalled(label: string): Promise<void> {
    expect(await this.driver.logoImageName()).toBe(label);
    expect(await this.driver.blockTypes()).toContain(label);
  }

  async theMissingLogoSays(hint: string): Promise<void> {
    expect(await this.driver.logoHint()).toBe(hint);
  }

  async theDocumentShowsThePills(labels: string[]): Promise<void> {
    expect(await this.driver.pills()).toEqual(labels);
  }

  async theAuthorEntersTheDocument(): Promise<void> {
    await this.driver.enter();
  }

  async theVariablesMenuOffers(labels: string[]): Promise<void> {
    expect(await this.driver.variablesMenu()).toEqual(labels);
  }

  async theAuthorChoosesInTheVariablesMenu(label: string): Promise<void> {
    await this.driver.chooseInVariablesMenu(label);
  }

  async theFormulaOffersTheData(data: { label: string; value: string }[]): Promise<void> {
    expect(await this.driver.formulaData()).toEqual(data);
  }

  async theApplicationReceives(text: string): Promise<void> {
    expect(await this.driver.storedText()).toBe(text);
  }

  async anEmptyPageReads(text: string): Promise<void> {
    expect(await this.driver.emptyPageText()).toBe(text);
  }
}

export async function withDocumentEditor(run: (app: DocumentEditorDsl) => Promise<void>): Promise<void> {
  const driver = driverFromEnv();
  try {
    await run(new DocumentEditorDsl(driver));
  } finally {
    await driver.close();
  }
}
