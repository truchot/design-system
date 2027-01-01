import { expect } from 'vitest';
import type { FieldKind, FieldValidityDriver } from './field-validity.driver';
import { driverFromEnv } from './drivers';

// Layer 2 — the vocabulary of a field and its validity.

export class FieldValidityDsl {
  constructor(private readonly driver: FieldValidityDriver) {}

  async aRequiredField(kind: FieldKind): Promise<void> {
    await this.driver.open({ kind, checkedBy: 'browser' });
  }

  async aRequiredFieldCheckedByTheApplication(kind: FieldKind): Promise<void> {
    await this.driver.open({ kind, checkedBy: 'application' });
  }

  async thePersonFillsItWith(text: string): Promise<void> {
    await this.driver.fillAndLeave(text);
  }

  async theApplicationRejectsIt(): Promise<void> {
    await this.driver.rejectFromTheApplication();
  }

  async theFieldStaysNeutral(): Promise<void> {
    expect(await this.driver.field()).toEqual({
      control: 'neutral',
      label: 'neutral',
      error: null,
      description: 'Une description.',
    });
  }

  async theFieldShowsItsError(): Promise<void> {
    expect(await this.driver.field()).toEqual({
      control: 'in error',
      label: 'in error',
      error: 'Une erreur.',
      description: null,
    });
  }

  async theControlIsInError(): Promise<void> {
    expect((await this.driver.field()).control).toBe('in error');
  }
}

export async function withAField(scenario: (app: FieldValidityDsl) => Promise<void>): Promise<void> {
  const driver = driverFromEnv();
  try {
    await scenario(new FieldValidityDsl(driver));
  } finally {
    await driver.close();
  }
}
