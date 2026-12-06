import type { Meta, StoryObj } from '@storybook/react-vite';
import { OnboardingStep } from './onboarding-step';
import { UncontrolledInput } from '../primitives/uncontrolled-input';
import { Button } from '../primitives/button';
import { Card } from '../display/card';
import { DashboardPreviewBackground } from '../decorative/dashboard-preview-background';

const meta = {
  title: 'Templates/OnboardingStep',
  component: OnboardingStep,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    aside: <DashboardPreviewBackground className="h-full" filterId="filter0_f_onboarding_step" />,
  },
} satisfies Meta<typeof OnboardingStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstStep: Story = {
  args: {
    currentStep: 1,
    totalSteps: 4,
    stepTitle: 'Informations',
    stepDescription: "Renseignez les informations de votre organisation.",
    title: 'Bienvenue sur Acme',
    description: 'Configurez votre espace en quelques étapes.',
    children: (
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Nom de l'organisation</h2>
        <UncontrolledInput placeholder="Mon organisme de formation" />
        <div className="mt-6 flex justify-end">
          <Button>Suivant</Button>
        </div>
      </Card>
    ),
  },
};

export const MiddleStep: Story = {
  args: {
    currentStep: 3,
    totalSteps: 4,
    stepTitle: 'Formateurs',
    title: 'Bienvenue sur Acme',
    children: (
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Invitez vos formateurs</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Ajoutez les adresses email de vos formateurs pour les inviter.
        </p>
        <div className="space-y-3">
          <UncontrolledInput placeholder="formateur@exemple.fr" />
          <UncontrolledInput placeholder="formateur2@exemple.fr" />
        </div>
        <div className="mt-6 flex justify-between">
          <Button variant="outline">Retour</Button>
          <Button>Suivant</Button>
        </div>
      </Card>
    ),
  },
};

export const LastStep: Story = {
  args: {
    currentStep: 4,
    totalSteps: 4,
    stepTitle: 'Confirmation',
    title: 'Bienvenue sur Acme',
    children: (
      <Card className="p-6 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-green-100">
          <span className="text-2xl">✓</span>
        </div>
        <h2 className="mb-2 text-lg font-semibold">Configuration terminée !</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Votre espace est prêt. Vous pouvez commencer à utiliser Acme.
        </p>
        <Button>Accéder au tableau de bord</Button>
      </Card>
    ),
  },
};
