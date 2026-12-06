import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  FileText,
  DollarSign,
  Target,
  BookOpen,
  Users,
  Share2,
} from '../icons';
import { WorkflowPanel } from './workflow-panel';
import type { WorkflowStep } from './workflow-stepper';
import type { WorkflowDocument } from './workflow-document-list';

const meta = {
  title: 'Organismes/WorkflowPanel',
  component: WorkflowPanel,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div className="w-[420px] bg-white rounded-lg p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkflowPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

// ---------------------------------------------------------------------------
// Shared data
// ---------------------------------------------------------------------------

const workflowSteps: WorkflowStep[] = [
  {
    id: 'info',
    title: 'Informations générales',
    description: 'Titre, durée, modalité de la formation',
    icon: FileText,
    status: 'completed',
    actions: [{ label: 'Ouvrir', onClick: () => {} }],
  },
  {
    id: 'pricing',
    title: 'Tarification',
    description: 'Définir le prix HT et les conditions',
    icon: DollarSign,
    status: 'completed',
    actions: [{ label: 'Ouvrir', onClick: () => {} }],
  },
  {
    id: 'objectives',
    title: 'Objectifs pédagogiques',
    description: 'Lister les objectifs de la formation',
    icon: Target,
    status: 'in-progress',
    actions: [{ label: 'Ouvrir', onClick: () => {} }],
  },
  {
    id: 'trainers',
    title: 'Formateurs',
    description: 'Assigner les formateurs au programme',
    icon: Users,
    status: 'pending',
    actions: [{ label: 'Ouvrir', onClick: () => {} }],
  },
  {
    id: 'distribution',
    title: 'Distribution',
    description: 'Configurer les canaux de diffusion',
    icon: Share2,
    status: 'blocked',
    actions: [{ label: 'Ouvrir', onClick: () => {} }],
  },
];

const sampleDocuments: WorkflowDocument[] = [
  {
    id: 'conv',
    title: 'Convention de formation',
    faviconUrl: 'https://edusign.com',
    href: 'https://edusign.com/documents/convention-123',

  },
  {
    id: 'prog',
    title: 'Programme détaillé de la formation incluant les objectifs pédagogiques et les modalités d\'évaluation',
    faviconUrl: 'https://edusign.com',
    href: 'https://edusign.com/documents/programme-456',
  },
  {
    id: 'devis',
    title: 'Devis de la formation',
    faviconUrl: 'https://qonto.com',
    href: 'https://qonto.com/invoices/devis-789',

  },
];

// ---------------------------------------------------------------------------
// Stories
// ---------------------------------------------------------------------------

/**
 * Stepper actif + documents avec favicons, liens et boutons Télécharger.
 */
export const Default: Story = {
  args: {
    steps: workflowSteps,
    documents: sampleDocuments,
  },
};

/**
 * Stepper disabled + documents.
 */
export const DisabledStepper: Story = {
  args: {
    steps: workflowSteps,
    isDisabled: true,
    documents: sampleDocuments,
  },
};

/**
 * Panel sans documents — uniquement le stepper.
 */
export const StepperOnly: Story = {
  args: {
    steps: workflowSteps,
  },
};

/**
 * Documents provenant de différentes intégrations avec actions.
 */
export const MultipleIntegrations: Story = {
  args: {
    steps: workflowSteps,
    documents: [
      ...sampleDocuments,
      {
        id: 'facture',
        title: 'Facture de la formation',
        faviconUrl: 'https://pennylane.com',
        href: 'https://pennylane.com/invoices/123',

      },
    ],
  },
};

/**
 * Documents avec noms très longs — vérifie le text-ellipsis + tooltip.
 */
export const LongDocumentNames: Story = {
  args: {
    steps: workflowSteps,
    documents: [
      {
        id: 'conv-long',
        title: 'Convention de formation professionnelle continue — Programme avancé de management et leadership organisationnel 2026',
        faviconUrl: 'https://edusign.com',
        href: 'https://edusign.com/documents/convention-123',
    
      },
      {
        id: 'prog-long',
        title: 'Programme détaillé de la formation incluant les objectifs pédagogiques et les modalités d\'évaluation des acquis',
        faviconUrl: 'https://edusign.com',
        href: 'https://edusign.com/documents/programme-456',
      },
      {
        id: 'devis-long',
        title: 'Devis de la formation avec conditions générales de vente et modalités de paiement échelonné',
        faviconUrl: 'https://qonto.com',
        href: 'https://qonto.com/invoices/devis-789',
    
      },
    ],
  },
};

/**
 * Mix de favicons et icônes Lucide (fallback).
 */
export const MixedIcons: Story = {
  args: {
    steps: workflowSteps,
    documents: [
      {
        id: 'conv',
        title: 'Convention de formation',
        faviconUrl: 'https://edusign.com',
        href: 'https://edusign.com/doc/123',

      },
      {
        id: 'brouillon',
        title: 'Brouillon interne',
        icon: FileText,
        onClick: () => alert('Ouvrir brouillon'),
      },
      {
        id: 'devis',
        title: 'Devis de la formation',
        faviconUrl: 'https://qonto.com',
        href: 'https://qonto.com/doc/456',
      },
    ],
  },
};
