import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ConfirmDialog } from './confirm-dialog';
import { Button } from '../primitives/button';

const meta = {
  title: 'Molécules/ConfirmDialog',
  component: ConfirmDialog,
  tags: ['autodocs'],
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj;

export const Destructive: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="destructive" onClick={() => setOpen(true)}>
          Supprimer le modèle
        </Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          destructive
          title="Supprimer ce modèle ?"
          description="Le modèle « Convention 2024 » sera supprimé définitivement. Cette action est irréversible."
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
};

export const Confirm: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Publier</Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title="Publier ce programme ?"
          description="Il deviendra visible par les bénéficiaires."
          confirmLabel="Publier"
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
};

export const Loading: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    return (
      <>
        <Button variant="destructive" onClick={() => setOpen(true)}>
          Supprimer
        </Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          destructive
          loading={loading}
          title="Supprimer ce membre ?"
          description="Cette action est irréversible."
          onConfirm={() => {
            setLoading(true);
            setTimeout(() => {
              setLoading(false);
              setOpen(false);
            }, 1500);
          }}
        />
      </>
    );
  },
};
