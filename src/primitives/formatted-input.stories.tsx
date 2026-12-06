import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormattedInput } from './formatted-input';

/** Groups the digits by successive sizes, as the app does for a SIRET (3, 3, 3, 5). */
const grouped =
  (groups: number[]) =>
  (value: string): string => {
    const parts: string[] = [];
    let start = 0;
    for (const size of groups) {
      if (start >= value.length) break;
      parts.push(value.slice(start, start + size));
      start += size;
    }
    if (start < value.length) parts.push(value.slice(start));
    return parts.join(' ');
  };

function Demo({ groups, initial, label }: { groups: number[]; initial: string; label: string }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="flex w-80 flex-col gap-2">
      <label htmlFor="formatted" className="text-sm font-medium">
        {label}
      </label>
      <FormattedInput id="formatted" inputMode="numeric" value={value} onChange={setValue} format={grouped(groups)} />
      <p className="text-sm text-muted-foreground">Valeur enregistrée : {value || '—'}</p>
    </div>
  );
}

const meta = {
  title: 'Atomes/FormattedInput',
  component: Demo,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** SIRET : 3, 3, 3 puis 5 chiffres, groupés pendant la saisie. */
export const Siret: Story = {
  args: { groups: [3, 3, 3, 5], initial: '91841994600010', label: 'SIRET' },
};

/** Numéro de déclaration d'activité : 2, 2, 5 puis 2 chiffres, comme sur le récépissé. */
export const DeclarationNumber: Story = {
  args: { groups: [2, 2, 5, 2], initial: '', label: 'Numéro de déclaration' },
};
