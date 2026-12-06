import type { EmailBlockToolbarDriver } from '../block-toolbar.driver';
import { UiEmailBlockToolbarDriver } from './ui.driver';

/** The toolbar lives in the editor alone: one channel, on every commit. */
export function driverFromEnv(env: Record<string, string | undefined> = process.env): EmailBlockToolbarDriver {
  const channel = env.ACCEPTANCE_DRIVER;
  if (!channel || channel === 'ui') return new UiEmailBlockToolbarDriver();
  throw new Error(`unknown ACCEPTANCE_DRIVER "${channel}" — ui`);
}
