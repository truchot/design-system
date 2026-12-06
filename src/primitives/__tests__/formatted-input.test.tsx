/**
 * FormattedInput — le champ se lit formaté pendant la saisie, son propriétaire
 * garde la valeur brute, et le curseur reste là où l'on tape.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { FormattedInput } from '../formatted-input';

const siret = (value: string) => {
  const parts: string[] = [];
  let start = 0;
  for (const size of [3, 3, 3, 5]) {
    if (start >= value.length) break;
    parts.push(value.slice(start, start + size));
    start += size;
  }
  if (start < value.length) parts.push(value.slice(start));
  return parts.join(' ');
};

function Siret({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <FormattedInput aria-label="SIRET" value={value} onChange={setValue} format={siret} />
      <output>{value}</output>
    </>
  );
}

const field = () => screen.getByLabelText('SIRET') as HTMLInputElement;
const stored = () => screen.getByRole('status').textContent;

describe('FormattedInput', () => {
  it('groups the digits as they are typed, and keeps them raw', async () => {
    render(<Siret />);
    await userEvent.type(field(), '91841994600010');
    expect(field().value).toBe('918 419 946 00010');
    expect(stored()).toBe('91841994600010');
  });

  it('drops what is not a digit, and never a digit, even past the format', async () => {
    render(<Siret />);
    await userEvent.type(field(), '918-419a946 000109');
    expect(field().value).toBe('918 419 946 00010 9');
    expect(stored()).toBe('918419946000109');
  });

  it('inserts a digit typed in the middle of a full value, without replacing or pushing out any other', async () => {
    render(<Siret initial="91841994600010" />);
    await userEvent.type(field(), '7', { initialSelectionStart: 3, initialSelectionEnd: 3 });
    expect(stored()).toBe('918741994600010');
    expect(field().selectionStart).toBe(5);
  });

  it('reads a pasted, already grouped value', async () => {
    render(<Siret />);
    field().focus();
    await userEvent.paste('918 419 946 00010');
    expect(stored()).toBe('91841994600010');
  });

  it('keeps the caret after the digit typed in the middle', async () => {
    render(<Siret initial="9184199" />);
    field().setSelectionRange(1, 1);
    await userEvent.type(field(), '0', { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(field().value).toBe('901 841 99');
    expect(field().selectionStart).toBe(2);
  });

  it('removes the digit before a separator on backspace', async () => {
    render(<Siret initial="9184" />);
    // « 918 |4 » : le curseur juste après l'espace.
    await userEvent.type(field(), '{Backspace}', { initialSelectionStart: 4, initialSelectionEnd: 4 });
    expect(stored()).toBe('914');
    expect(field().value).toBe('914');
  });
});
