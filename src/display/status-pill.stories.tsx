import type { Meta, StoryObj } from '@storybook/react-vite';
import { CheckCircle, Clock, XCircle } from '../icons';
import { StatusPill } from './status-pill';

const meta = {
  title: 'Molécules/StatusPill',
  component: StatusPill,
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['success', 'warning', 'danger', 'info', 'brand', 'neutral'],
    },
    shape: {
      control: 'inline-radio',
      options: ['pill', 'rounded'],
    },
  },
  args: {
    tone: 'success',
    label: 'Actif',
    dot: true,
  },
} satisfies Meta<typeof StatusPill>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllTones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <StatusPill tone="success" label="Succès" dot />
      <StatusPill tone="warning" label="En attente" dot />
      <StatusPill tone="danger" label="Rejeté" dot />
      <StatusPill tone="info" label="Info" dot />
      <StatusPill tone="brand" label="Nouveau" dot />
      <StatusPill tone="neutral" label="Inactif" dot />
    </div>
  ),
};

export const Shapes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground text-xs">pill (statut) :</span>
        <StatusPill tone="success" label="Actif" dot shape="pill" />
        <StatusPill tone="warning" label="En attente" dot shape="pill" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground text-xs">rounded (rôle) :</span>
        <StatusPill tone="info" label="Administrateur" shape="rounded" />
        <StatusPill tone="brand" label="Propriétaire" shape="rounded" />
        <StatusPill tone="neutral" label="Membre" shape="rounded" />
      </div>
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <StatusPill tone="info" label="En attente" icon={Clock} />
      <StatusPill tone="success" label="Validé" icon={CheckCircle} />
      <StatusPill tone="danger" label="Rejeté" icon={XCircle} />
    </div>
  ),
};

export const WithTooltip: Story = {
  args: {
    tone: 'danger',
    label: 'Rejeté',
    icon: XCircle,
    dot: false,
    tooltip: 'Motif : dossier incomplet.',
  },
};

/** Realistic mappings — how domains would consume it. */
export const Examples: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground text-xs">Membre :</span>
        <StatusPill tone="success" label="Actif" dot />
        <StatusPill tone="warning" label="Invitation en attente" dot />
        <StatusPill tone="neutral" label="Inactif" dot />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground text-xs">Rôle :</span>
        <StatusPill tone="info" label="Administrateur" />
        <StatusPill tone="brand" label="Propriétaire" />
        <StatusPill tone="success" label="Formateur" />
        <StatusPill tone="neutral" label="Membre" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground text-xs">Soumission :</span>
        <StatusPill tone="info" label="En attente" icon={Clock} />
        <StatusPill tone="success" label="Validé" icon={CheckCircle} />
        <StatusPill tone="danger" label="Rejeté" icon={XCircle} tooltip="Motif : données incomplètes." />
      </div>
    </div>
  ),
};
