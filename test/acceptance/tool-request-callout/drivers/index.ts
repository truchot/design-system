import type { ToolRequestCalloutDriver } from '../tool-request-callout.driver';
import { UiToolRequestCalloutDriver } from './ui.driver';

/** The callout is a design-system molecule: one channel, on every commit. */
export function driverFromEnv(env: Record<string, string | undefined> = process.env): ToolRequestCalloutDriver {
  const channel = env.ACCEPTANCE_DRIVER;
  if (!channel || channel === 'ui' || channel === 'memory') return new UiToolRequestCalloutDriver();
  throw new Error(`unknown ACCEPTANCE_DRIVER "${channel}" — ui`);
}
