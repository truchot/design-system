import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText, Users, BookOpen, Calendar, Euro } from '../icons';
import { WorkflowSection } from './workflow-section';
import { WorkflowStepper, type WorkflowStep } from './workflow-stepper';

const meta = {
  title: 'Organismes/WorkflowSection',
  component: WorkflowSection,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const sampleSteps: WorkflowStep[] = [
  {
    id: 'info',
    title: 'Informations générales',
    description: 'Titre, durée, modalité',
    icon: FileText,
    status: 'completed',
  },
  {
    id: 'beneficiaries',
    title: 'Identifier les bénéficiaires',
    description: ['1 entreprise', '3 apprenants'],
    icon: Users,
    status: 'completed',
  },
  {
    id: 'program',
    title: 'Affiner le programme',
    description: 'React Avancé',
    icon: BookOpen,
    status: 'in-progress',
    actionLabel: 'À compléter',
  },
  {
    id: 'sessions',
    title: 'Planifier les sessions',
    description: ['18h (3 sessions)', 'Du 15/03 au 17/03'],
    icon: Calendar,
    status: 'pending',
  },
  {
    id: 'pricing',
    title: 'Prix et tarification',
    description: 'Tarification non configurée',
    icon: Euro,
    status: 'blocked',
  },
];

/** Section remplie avec des étapes workflow */
export const Filled: Story = {
  render: () => (
    <div className="w-[400px]">
      <WorkflowSection title="Préparer sa formation" completedCount={2} totalCount={5}>
        <WorkflowStepper steps={sampleSteps} />
      </WorkflowSection>
    </div>
  ),
};

/** Section vide avec message de fallback */
export const Empty: Story = {
  render: () => (
    <div className="w-[400px]">
      <WorkflowSection
        title="S'améliorer en continu"
        completedCount={0}
        totalCount={0}
        emptyMessage="Les modules d'amélioration continue arrivent bientôt."
      >
        {null}
      </WorkflowSection>
    </div>
  ),
};

/** 100% complété */
export const AllCompleted: Story = {
  render: () => (
    <div className="w-[400px]">
      <WorkflowSection title="Dispenser sa formation" completedCount={3} totalCount={3}>
        <WorkflowStepper
          steps={sampleSteps.slice(0, 3).map((s) => ({
            ...s,
            status: 'completed' as const,
            actionLabel: undefined,
          }))}
        />
      </WorkflowSection>
    </div>
  ),
};
