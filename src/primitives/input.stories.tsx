import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Input } from './input';

const meta = {
  title: 'Atomes/Input',
  component: Input,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'search', 'tel', 'url'],
    },
    disabled: {
      control: 'boolean',
    },
    placeholder: {
      control: 'text',
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    type: 'text',
  },
};

export const WithPlaceholder: Story = {
  args: {
    type: 'email',
    placeholder: 'Enter your email...',
  },
};

export const Disabled: Story = {
  args: {
    type: 'text',
    placeholder: 'Disabled input',
    disabled: true,
  },
};

/** Contrôlé : la valeur vit dans l'état React (`value` + `onChange`). */
export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <div className="w-64 space-y-2">
        <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Saisir du texte…" />
        <p className="text-sm text-muted-foreground">Valeur : {value || '—'}</p>
      </div>
    );
  },
};

/** Non contrôlé : `defaultValue` fixe la valeur de départ, le champ garde la suite. */
export const Uncontrolled: Story = {
  args: {
    defaultValue: 'Valeur initiale',
  },
};
