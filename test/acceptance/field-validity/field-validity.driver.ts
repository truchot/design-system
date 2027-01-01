// Layer 3 — what the suite needs from a form, whatever shows it.

export type FieldKind = 'email' | 'multiline';

export interface FieldOnScreen {
  control: 'neutral' | 'in error';
  label: 'neutral' | 'in error';
  error: string | null;
  description: string | null;
}

export interface FieldValidityDriver {
  /** A form holding one required field, checked by the browser or by the application itself. */
  open(field: { kind: FieldKind; checkedBy: 'browser' | 'application' }): Promise<void>;
  fillAndLeave(text: string): Promise<void>;
  rejectFromTheApplication(): Promise<void>;
  field(): Promise<FieldOnScreen>;
  close(): Promise<void>;
}
