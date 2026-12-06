import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ControlledInput } from './controlled-input';

const meta = {
  title: 'Atomes/ControlledInput',
  component: ControlledInput,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <ControlledInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Saisir du texte…"
        className="w-64"
      />
    );
  },
};

export const WithInitialValue: Story = {
  render: () => {
    const [value, setValue] = useState('Valeur initiale');
    return (
      <ControlledInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-64"
      />
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <ControlledInput
      value="Lecture seule"
      onChange={() => {}}
      disabled
      className="w-64"
    />
  ),
};
