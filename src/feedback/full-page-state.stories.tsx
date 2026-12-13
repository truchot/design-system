import type { Meta, StoryObj } from '@storybook/react-vite';
import { Check, Plus } from '../icons';
import { FullPageState } from './full-page-state';
import { Button } from '../primitives/button';
import { FormError } from './form-error';
import { StoryIllustration } from '../_stories/illustration';

const meta = {
  title: 'Organismes/FullPageState',
  component: FullPageState,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FullPageState>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Les trois états de la page publique de confirmation d'inscription à la
 * newsletter (`/emailing/confirmation/[token]`).
 */
export const NewsletterAConfirmer: Story = {
  name: 'Newsletter — à confirmer',
  args: {
    className: 'min-h-screen',
    illustration: <StoryIllustration className="w-44 h-auto" />,
    title: 'Confirmer votre inscription',
    description: "Un dernier clic et vous recevrez la newsletter d'Acme.",
    action: (
      <form className="flex w-full max-w-xl flex-col items-center gap-4">
        <Button type="button">
          <Check className="size-4 opacity-50" />
          Confirmer mon inscription
        </Button>
      </form>
    ),
  },
};

export const NewsletterConfirmee: Story = {
  name: 'Newsletter — confirmée',
  args: {
    className: 'min-h-screen',
    illustration: <StoryIllustration className="w-44 h-auto" />,
    title: 'Inscription confirmée',
    description: "Votre inscription est confirmée. Vous recevrez désormais la newsletter d'Acme.",
  },
};

export const NewsletterLienInvalide: Story = {
  name: 'Newsletter — lien invalide',
  args: {
    className: 'min-h-screen',
    illustration: <StoryIllustration className="w-44 h-auto" />,
    title: 'Lien invalide',
    description: "Ce lien de confirmation n'est pas valide.",
  },
};

/**
 * L'état d'erreur de l'action : le refus s'affiche au-dessus du bouton, qui
 * reste proposé.
 */
export const NewsletterRefusDeLAction: Story = {
  name: "Newsletter — refus de l'action",
  args: {
    className: 'min-h-screen',
    illustration: <StoryIllustration className="w-44 h-auto" />,
    title: 'Confirmer votre inscription',
    description: "Un dernier clic et vous recevrez la newsletter d'Acme.",
    action: (
      <form className="flex w-full max-w-xl flex-col items-center gap-4">
        <Button type="button">
          <Check className="size-4 opacity-50" />
          Confirmer mon inscription
        </Button>
        <FormError
          className="text-balance"
          errors={[
            'Ce lien de confirmation a expiré. Inscrivez-vous de nouveau depuis le site pour en recevoir un neuf.',
          ]}
        />
      </form>
    ),
  },
};

/**
 * Avec en-tête bordée : la variante employée par les états vides et les
 * messages d'erreur à l'intérieur de l'application.
 */
export const AvecEnTete: Story = {
  name: 'Avec en-tête',
  args: {
    className: 'min-h-screen',
    header: 'Dossiers de formation',
    illustration: <img src="/images/illustration-dossier.svg" width={159} height={160} alt="" />,
    title: 'Créez votre première action de formation',
    description: (
      <>
        <p>Définissez vos objectifs, ajoutez vos sessions et structurez automatiquement votre dossier Qualiopi.</p>
        <p>On vous guide pas à pas… et vous êtes conforme dès le départ.</p>
      </>
    ),
    action: (
      <Button>
        <Plus className="h-4 w-4 opacity-50" />
        Créer un dossier
      </Button>
    ),
  },
};

/**
 * Disque personnalisé : une page plein écran qui veut un disque plus grand
 * que la page n'est large, ici 81vh sur mobile et 62vh en grand écran.
 */
export const DisquePersonnalise: Story = {
  name: 'Disque personnalisé',
  args: {
    className: 'min-h-screen overflow-hidden',
    discClassName: 'h-[81vh] w-auto max-w-none lg:h-[62vh] lg:max-h-none',
    title: 'Bien essayé, mais votre essai gratuit est terminé',
    description: 'Votre organisme est en lecture seule : vous pouvez consulter vos dossiers, mais plus les modifier.',
    action: <Button>Activer mon abonnement</Button>,
  },
}
