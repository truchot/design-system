import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  FileText,
  DollarSign,
  Share2,
  Target,
  BookOpen,
  Users,
} from '../icons';
import { WorkflowStepper, type WorkflowStep } from './workflow-stepper';

const meta = {
  title: 'Organismes/WorkflowStepper',
  component: WorkflowStepper,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof WorkflowStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

const sampleSteps: WorkflowStep[] = [
  {
    id: 'info',
    title: 'Informations générales',
    description: 'Titre, durée, modalité de la formation',
    icon: FileText,
    status: 'completed',
  },
  {
    id: 'pricing',
    title: 'Tarification',
    description: 'Définir le prix HT et les conditions',
    icon: DollarSign,
    status: 'completed',
  },
  {
    id: 'objectives',
    title: 'Objectifs pédagogiques',
    description: 'Lister les objectifs de la formation',
    icon: Target,
    status: 'in-progress',
  },
  {
    id: 'modules',
    title: 'Modules',
    description: 'Structurer le contenu pédagogique',
    icon: BookOpen,
    status: 'pending',
  },
  {
    id: 'trainers',
    title: 'Formateurs',
    description: 'Assigner les formateurs au programme',
    icon: Users,
    status: 'pending',
  },
  {
    id: 'distribution',
    title: 'Distribution',
    description: 'Configurer les canaux de diffusion',
    icon: Share2,
    status: 'blocked',
  },
];

export const Default: Story = {
  args: {
    steps: sampleSteps,
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};

export const AllCompleted: Story = {
  args: {
    steps: sampleSteps.map((step) => ({ ...step, status: 'completed' as const })),
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};

export const Disabled: Story = {
  args: {
    steps: sampleSteps,
    isDisabled: true,
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};
