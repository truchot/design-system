import type { FieldValidityDriver } from '../field-validity.driver';
import { UiFieldValidityDriver } from './ui.driver';

/** A field lives on screen alone: one channel, on every commit. */
export function driverFromEnv(env: Record<string, string | undefined> = process.env): FieldValidityDriver {
  const channel = env.ACCEPTANCE_DRIVER;
  if (!channel || channel === 'ui') return new UiFieldValidityDriver();
  throw new Error(`unknown ACCEPTANCE_DRIVER "${channel}" — ui`);
}
