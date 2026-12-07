import { expect } from 'vitest';
import type { DocumentEditorDriver, DocumentSetup } from './document-editor.driver';
import { driverFromEnv } from './drivers';

// Layer 2 — the vocabulary of an application that embeds the document editor.

export class DocumentEditorDsl {
  constructor(private readonly driver: DocumentEditorDriver) {}

  async aDocument(setup: DocumentSetup): Promise<void> {
    await this.driver.open(setup);
  }

  async theImageBlockShows(url: string, name: string): Promise<void> {
    expect(await this.driver.shownImage()).toBe(url);
    expect(await this.driver.shownImageName()).toBe(name);
  }

  async theImageBlockShowsTheExample(text: string): Promise<void> {
    expect(await this.driver.shownImage()).toBeNull();
    expect(await this.driver.imageExample()).toBe(text);
  }

  async theMissingImageSays(hint: string): Promise<void> {
    expect(await this.driver.imageHint()).toBe(hint);
  }

  async theBlockTypesInclude(label: string): Promise<void> {
    expect(await this.driver.blockTypes()).toContain(label);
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
