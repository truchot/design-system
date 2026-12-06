'use client';

import * as React from 'react';
import { Input } from './input';

/** Keeps the digits only: the default reading of a formatted identifier. */
export const digitsOnly = (text: string): string => text.replace(/\D+/g, '');

export interface FormattedInputProps
  extends Omit<React.ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange'> {
  /** The raw value, as it is stored (for example the 14 digits of a SIRET). */
  value: string;
  /** Called with the raw value read back from what was typed or pasted. */
  onChange: (value: string) => void;
  /** How the raw value reads in the field, while it is being typed (« 918 419 9 »). */
  format: (value: string) => string;
  /** How the text of the field reads back as a raw value. Digits only by default. */
  parse?: (text: string) => string;
}

/**
 * A text field that shows its value formatted as it is typed (grouped digits of
 * a SIRET, of a phone number…) while its owner keeps the raw value. Formatting
 * never drops nor replaces a character: `format` must keep everything it is
 * given. The caret stays after the character just typed, even when a separator
 * is added before it.
 *
 * Works as a react-hook-form field: `<FormattedInput format={…} {...field} />`.
 */
export const FormattedInput = React.forwardRef<HTMLInputElement, FormattedInputProps>(function FormattedInput(
  { value, onChange, format, parse = digitsOnly, ...props },
  forwardedRef,
) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  // How many raw characters stand before the caret, to put it back after the formatting.
  const pendingCaret = React.useRef<number | null>(null);
  const shown = format(value ?? '');

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );

  React.useLayoutEffect(() => {
    const input = inputRef.current;
    const rawBefore = pendingCaret.current;
    pendingCaret.current = null;
    if (!input || rawBefore === null || document.activeElement !== input) return;
    let caret = 0;
    while (caret < shown.length && parse(shown.slice(0, caret)).length < rawBefore) caret += 1;
    input.setSelectionRange(caret, caret);
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    const caret = event.target.selectionStart ?? text.length;
    let raw = parse(text);
    let rawBefore = parse(text.slice(0, caret)).length;
    // Backspace on a separator removes the character before it, as if the separator were not there.
    const inputType = (event.nativeEvent as InputEvent).inputType;
    if (raw === parse(shown) && text.length < shown.length && inputType === 'deleteContentBackward' && rawBefore > 0) {
      raw = raw.slice(0, rawBefore - 1) + raw.slice(rawBefore);
      rawBefore -= 1;
    }
    pendingCaret.current = rawBefore;
    // Formatting only adds separators: every character typed is kept, even past
    // what the format expects (a fifteenth digit…), for the validation to judge.
    onChange(raw);
  };

  return <Input ref={setRefs} type="text" {...props} value={shown} onChange={handleChange} />;
});
