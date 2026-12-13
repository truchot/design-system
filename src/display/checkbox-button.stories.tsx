import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CheckboxButton } from './checkbox-button';

const meta = {
  title: 'Molécules/CheckboxButton',
  component: CheckboxButton,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return (
      <CheckboxButton
        id="demo"
        checked={checked}
        onCheckedChange={setChecked}
        label="Activer cette option"
      />
    );
  },
};

export const WithDescription: Story = {
  render: () => {
    const [checked, setChecked] = useState(true);
    return (
      <CheckboxButton
        id="desc"
        checked={checked}
        onCheckedChange={setChecked}
        label="Notifications par email"
        description="Recevoir un email à chaque nouvelle soumission"
      />
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <CheckboxButton
      id="disabled"
      checked={false}
      onCheckedChange={() => {}}
      label="Option désactivée"
      description="Contactez l'administrateur"
      disabled
    />
  ),
};

export const WithLink: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return (
      <CheckboxButton
        id="link"
        checked={checked}
        onCheckedChange={setChecked}
        label={
          <>
            J’accepte les{' '}
            <a href="#cgu" className="underline underline-offset-2">
              conditions générales d’utilisation
            </a>
            .
          </>
        }
      />
    );
  },
};
