import type { Meta, StoryObj } from '@storybook/react-vite';
import { toast } from 'sonner';
import { Toaster } from './sonner';
import { Button } from '../primitives/button';

const meta = {
  title: 'Molécules/Sonner',
  component: Toaster,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div>
        <Story />
        <Toaster />
      </div>
    ),
  ],
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Les icônes des toasts utilisent StatusIcon du Design System
 * (success, error, warning, info).
 */
export const Default: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast('Notification par défaut')}>
        Toast par défaut
      </Button>
      <Button variant="outline" onClick={() => toast.success('Opération réussie !')}>
        Succès
      </Button>
      <Button variant="outline" onClick={() => toast.error('Une erreur est survenue.')}>
        Erreur
      </Button>
      <Button variant="outline" onClick={() => toast.warning('Attention requise.')}>
        Attention
      </Button>
      <Button variant="outline" onClick={() => toast.info('Information utile.')}>
        Info
      </Button>
    </div>
  ),
};

export const WithDescription: Story = {
  render: () => (
    <Button
      variant="outline"
      onClick={() =>
        toast.success('Formation enregistrée', {
          description: 'La formation a été ajoutée au programme.',
        })
      }
    >
      Toast avec description
    </Button>
  ),
};

export const WithAction: Story = {
  render: () => (
    <Button
      variant="outline"
      onClick={() =>
        toast('Document supprimé', {
          action: {
            label: 'Annuler',
            onClick: () => toast('Suppression annulée'),
          },
        })
      }
    >
      Toast avec action
    </Button>
  ),
};
