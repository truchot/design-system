import type { DocumentEditorDriver } from '../document-editor.driver';
import { UiDocumentEditorDriver } from './ui.driver';

/** The editor lives in the browser alone: one channel, on every commit. */
export function driverFromEnv(env: Record<string, string | undefined> = process.env): DocumentEditorDriver {
  const channel = env.ACCEPTANCE_DRIVER;
  if (!channel || channel === 'ui') return new UiDocumentEditorDriver();
  throw new Error(`unknown ACCEPTANCE_DRIVER "${channel}" — ui`);
}
