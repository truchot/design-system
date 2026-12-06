import type { Meta, StoryObj } from '@storybook/react-vite';
import { Callout } from './callout';

const meta = {
  title: 'Molécules/Callout',
  component: Callout,
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['info', 'success', 'warning', 'danger', 'brand', 'neutral'],
    },
    appearance: {
      control: 'inline-radio',
      options: ['subtle', 'solid'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
    },
  },
  args: {
    tone: 'info',
    title: 'Information',
    children: "Ceci est un message d'information contextuel.",
  },
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllTones: Story = {
  render: () => (
    <div className="flex w-[28rem] max-w-full flex-col gap-3">
      <Callout tone="info" title="Information">
        Votre dossier a été enregistré en brouillon.
      </Callout>
      <Callout tone="success" title="Enregistré">
        Vos modifications ont bien été enregistrées.
      </Callout>
      <Callout tone="warning" title="Action requise">
        Certaines informations sont manquantes avant validation.
      </Callout>
      <Callout tone="danger" title="Erreur">
        Une erreur est survenue lors de l&apos;envoi du formulaire.
      </Callout>
      <Callout tone="brand" title="Astuce">
        Vous pouvez dupliquer un dossier depuis le menu contextuel.
      </Callout>
      <Callout tone="neutral" title="Note">
        Cette section est en lecture seule.
      </Callout>
    </div>
  ),
};

export const Appearance: Story = {
  render: () => (
    <div className="flex w-[28rem] max-w-full flex-col gap-4">
      <Callout appearance="solid" tone="brand" title="Solid (défaut)">
        Fond plein sans bordure.
      </Callout>
      <Callout appearance="subtle" tone="brand" title="Subtle">
        Bordure fine + fond très léger.
      </Callout>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex w-[28rem] max-w-full flex-col gap-4">
      <Callout size="sm" appearance="solid" tone="brand" title="Small">
        Encart compact.
      </Callout>
      <Callout size="md" appearance="solid" tone="brand" title="Medium">
        Taille par défaut.
      </Callout>
      <Callout size="lg" appearance="solid" tone="brand" title="Large">
        Panneau spacieux, titre renforcé.
      </Callout>
    </div>
  ),
};

export const TipsPanel: Story = {
  args: {
    tone: 'brand',
    appearance: 'solid',
    size: 'lg',
    title: 'Conseils pour bien démarrer',
    children: undefined,
    items: [
      'Renseignez le SIRET pour préremplir les informations légales.',
      'Ajoutez au moins un bénéficiaire avant de générer la convention.',
      'Vérifiez le tarif avant publication.',
    ],
  },
};

export const WithItems: Story = {
  args: {
    tone: 'warning',
    title: 'Informations manquantes',
    children: undefined,
    items: [
      'Numéro SIRET du bénéficiaire',
      'Date de début de la formation',
      'Signature du responsable',
    ],
  },
};

export const Dismissible: Story = {
  args: {
    tone: 'danger',
    title: 'Session expirée',
    children: 'Veuillez vous reconnecter pour continuer.',
    onDismiss: () => {},
  },
};

export const MessageOnly: Story = {
  args: {
    tone: 'success',
    title: undefined,
    children: 'Bénéficiaire ajouté avec succès.',
  },
};

export const NoIcon: Story = {
  args: {
    tone: 'neutral',
    icon: false,
    title: undefined,
    children: 'Un encart discret, sans icône.',
  },
};
