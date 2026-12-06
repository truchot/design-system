import type { Meta, StoryObj } from '@storybook/react-vite';
import { Check, X, AlertTriangle, Clock, Info, HelpCircle, Lock } from '../icons';
import { StatusIcon } from './status-icon';
import { Card } from './card';

const meta = {
  title: 'Molécules/StatusIcon',
  component: StatusIcon,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** Tous les variants sémantiques (success, error, warning, info, default) */
export const SemanticVariants: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <StatusIcon variant="success" icon={Check} tooltip="Succès" />
      <StatusIcon variant="error" icon={X} tooltip="Erreur" />
      <StatusIcon variant="warning" icon={AlertTriangle} tooltip="Attention" />
      <StatusIcon variant="info" icon={Info} tooltip="Information" />
      <StatusIcon variant="default" icon={HelpCircle} tooltip="Par défaut" />
    </div>
  ),
};

/** Tous les variants workflow (completed, in-progress, pending, blocked) */
export const WorkflowVariants: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <StatusIcon variant="completed" icon={Check} tooltip="Complété" />
      <StatusIcon variant="in-progress" icon={Clock} tooltip="En cours" />
      <StatusIcon variant="pending" icon={AlertTriangle} tooltip="En attente" />
      <StatusIcon variant="blocked" icon={Lock} tooltip="Bloqué" />
    </div>
  ),
};

/** Taille md (28px) — ex-StatusBadge */
export const MediumSize: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <StatusIcon variant="success" icon={Check} size="md" />
      <StatusIcon variant="error" icon={X} size="md" />
      <StatusIcon variant="warning" icon={AlertTriangle} size="md" />
      <StatusIcon variant="completed" icon={Check} size="md" />
    </div>
  ),
};

/** Position absolue (top-right) — ex-StatusIconBadge */
export const AbsolutePosition: Story = {
  render: () => (
    <div className="flex gap-12">
      {([
        { variant: 'completed', icon: Check, label: 'Complété' },
        { variant: 'in-progress', icon: Clock, label: 'En cours' },
        { variant: 'pending', icon: AlertTriangle, label: 'En attente' },
        { variant: 'blocked', icon: Lock, label: 'Bloqué' },
      ] as const).map(({ variant, icon, label }) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <div className="relative size-12 rounded-md border bg-muted/30">
            <StatusIcon variant={variant} icon={icon} position="absolute" />
          </div>
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  ),
};

/** Sur une carte (cas d'usage réel WorkflowStepper) */
export const OnCard: Story = {
  render: () => (
    <Card className="relative w-64 rounded-sm border p-4">
      <StatusIcon variant="completed" icon={Check} position="absolute" />
      <p className="text-sm font-medium">Formation React</p>
      <p className="text-xs text-muted-foreground">Module validé</p>
    </Card>
  ),
};

/** Inline avec texte */
export const InlineWithText: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <StatusIcon variant="success" icon={Check} />
      <span className="text-sm">Formation validée</span>
    </div>
  ),
};

/** Sans tooltip */
export const WithoutTooltip: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <StatusIcon variant="success" icon={Check} />
      <StatusIcon variant="error" icon={X} />
      <StatusIcon variant="warning" icon={AlertTriangle} />
    </div>
  ),
};
