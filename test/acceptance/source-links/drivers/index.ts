import type { SourceLinksDriver } from '../source-links.driver';
import { UiSourceLinksDriver } from './ui.driver';

/** The sources are a design-system atom: one channel, on every commit. */
export function driverFromEnv(env: Record<string, string | undefined> = process.env): SourceLinksDriver {
  const channel = env.ACCEPTANCE_DRIVER;
  if (!channel || channel === 'ui' || channel === 'memory') return new UiSourceLinksDriver();
  throw new Error(`unknown ACCEPTANCE_DRIVER "${channel}" — ui`);
}
