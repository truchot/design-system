import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toaster } from '../overlays/sonner';
import { Button } from '../primitives/button';
import { toastHelpers } from './toast-helpers';

function ToastDemo() {
  return (
    <div className="flex min-w-75 flex-col gap-3">
      <Toaster />

      <Button
        variant="outline"
        onClick={() =>
          toastHelpers.success('Modifications enregistrees', {
            description: 'Vos changements ont bien ete sauvegardes.',
          })
        }
      >
        Success Toast
      </Button>

      <Button
        variant="destructive"
        onClick={() =>
          toastHelpers.error('Une erreur est survenue', {
            description: 'Impossible de sauvegarder vos modifications.',
          })
        }
      >
        Error Toast
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          toastHelpers.warning('Attention', {
            description: 'Votre session expire dans 5 minutes.',
          })
        }
      >
        Warning Toast
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          toastHelpers.info('Information', {
            description: 'Une mise a jour est disponible.',
          })
        }
      >
        Info Toast
      </Button>

      <Button
        variant="default"
        onClick={() =>
          toastHelpers.notification('Nouveau message', {
            description: 'Vous avez recu un nouveau message de Jean.',
            actions: [
              { label: 'Voir', onClick: () => {}, variant: 'primary' },
              { label: 'Ignorer', onClick: () => {}, variant: 'secondary' },
            ],
          })
        }
      >
        Notification Toast (with actions)
      </Button>
    </div>
  );
}

const meta = {
  title: 'Molécules/ToastHelpers',
  component: ToastDemo,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof ToastDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllTypes: Story = {};
