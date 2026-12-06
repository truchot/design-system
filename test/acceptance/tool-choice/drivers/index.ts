import type { ToolChoiceDriver } from '../tool-choice.driver';
import { UiToolChoiceDriver } from './ui.driver';

/** The tool choice is a design-system molecule: one channel, on every commit. */
export function driverFromEnv(env: Record<string, string | undefined> = process.env): ToolChoiceDriver {
  const channel = env.ACCEPTANCE_DRIVER;
  if (!channel || channel === 'ui' || channel === 'memory') return new UiToolChoiceDriver();
  throw new Error(`unknown ACCEPTANCE_DRIVER "${channel}" — ui`);
}
