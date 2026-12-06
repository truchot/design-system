import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  FileText,
  FileCheck,
  BookOpen,
  DollarSign,
  FileSignature,
  Plus,
} from '../icons';
import { WorkflowDocumentList } from './workflow-document-list';

const meta = {
  title: 'Organismes/WorkflowDocumentList',
  component: WorkflowDocumentList,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div className="w-[420px] bg-white rounded-lg p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkflowDocumentList>;

export default meta;
type Story = StoryObj<typeof meta>;

// ---------------------------------------------------------------------------
// Stories
// ---------------------------------------------------------------------------

/**
 * Documents avec favicons d'intégrations (Edusign, Qonto).
 */
export const Default: Story = {
  args: {
    stepIcon: FileText,
    stepTitle: 'Conventions de formation',
    documents: [
      {
        id: 'convention',
        title: 'Convention de formation',
        faviconUrl: 'https://edusign.com',
        onClick: () => alert('Ouvrir convention'),
      },
      {
        id: 'programme',
        title: 'Programme détaillé',
        faviconUrl: 'https://edusign.com',
        onClick: () => alert('Ouvrir programme'),
      },
      {
        id: 'devis',
        title: 'Devis de la formation',
        faviconUrl: 'https://qonto.com',
        onClick: () => alert('Ouvrir devis'),
      },
    ],
  },
};

/**
 * Document unique avec favicon.
 */
export const SingleDocument: Story = {
  args: {
    stepIcon: DollarSign,
    stepTitle: 'Facturation',
    documents: [
      {
        id: 'facture',
        title: 'Facture de la formation',
        faviconUrl: 'https://pennylane.com',
        onClick: () => alert('Ouvrir facture'),
      },
    ],
  },
};

/**
 * Documents sans action — pas d'icône ExternalLink.
 */
export const ReadOnly: Story = {
  args: {
    stepIcon: FileCheck,
    stepTitle: 'Attestations',
    documents: [
      {
        id: 'attestation',
        title: 'Attestation de fin de formation',
        faviconUrl: 'https://edusign.com',
      },
      {
        id: 'emargement',
        title: "Feuille d'émargement",
        faviconUrl: 'https://edusign.com',
      },
    ],
  },
};

/**
 * Mix de favicons et icônes Lucide (fallback).
 */
export const MixedIcons: Story = {
  args: {
    stepIcon: FileText,
    stepTitle: 'Documents mixtes',
    documents: [
      {
        id: 'convention',
        title: 'Convention de formation',
        faviconUrl: 'https://edusign.com',
        onClick: () => {},
      },
      {
        id: 'brouillon',
        title: 'Brouillon interne',
        icon: FileText,
        onClick: () => {},
      },
      {
        id: 'devis',
        title: 'Devis',
        faviconUrl: 'https://qonto.com',
        onClick: () => {},
      },
    ],
  },
};

/**
 * Sans header — uniquement la liste de documents.
 */
export const WithoutHeader: Story = {
  args: {
    documents: [
      {
        id: 'convention',
        title: 'Convention de formation',
        faviconUrl: 'https://edusign.com',
        onClick: () => {},
      },
      {
        id: 'devis',
        title: 'Devis',
        faviconUrl: 'https://qonto.com',
        onClick: () => {},
      },
    ],
  },
};

/**
 * Ligne d'action sous une carte : « Créer un devis » sous l'étape tarif,
 * « Préparer le contrat » sous un formateur externe. Grisée quand elle est
 * indisponible, avec un spinner pendant l'action.
 */
export const Actions: Story = {
  args: {
    className: 'rounded-t-none',
    documents: [
      { id: 'contrat', title: 'Préparer le contrat', icon: FileSignature, onClick: () => {} },
      { id: 'devis', title: 'Création en cours…', icon: Plus, onClick: () => {}, loading: true },
      { id: 'indisponible', title: 'Créer un devis', icon: Plus, onClick: () => {}, disabled: true },
    ],
  },
};
