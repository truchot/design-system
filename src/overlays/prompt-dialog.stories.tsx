import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { PromptDialog } from './prompt-dialog';
import { Button } from '../primitives/button';

const meta = {
  title: 'Molécules/PromptDialog',
  component: PromptDialog,
  tags: ['autodocs'],
} satisfies Meta<typeof PromptDialog>;

export default meta;
type Story = StoryObj;

export const Rename: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('Convention 2024');
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Renommer « {name} »
        </Button>
        <PromptDialog
          open={open}
          onOpenChange={setOpen}
          title="Renommer le modèle"
          description="Saisissez le nouveau nom du modèle."
          label="Nom"
          initialValue={name}
          confirmLabel="Renommer"
          onConfirm={(value) => setName(value)}
        />
      </>
    );
  },
};

export const WithValidation: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Ajouter une étiquette</Button>
        <PromptDialog
          open={open}
          onOpenChange={setOpen}
          title="Nouvelle étiquette"
          label="Nom de l'étiquette"
          placeholder="ex. Urgent"
          validate={(v) =>
            v.length < 3 ? 'Au moins 3 caractères requis.' : null
          }
          onConfirm={() => {}}
        />
      </>
    );
  },
};
