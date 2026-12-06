import type { Meta, StoryObj } from '@storybook/react-vite';
import { FolderOpen, Inbox, Plus } from '../icons';
import { EmptyState } from './empty-state';
import { Button } from '../primitives/button';
import { DottedGridPattern } from '../decorative/dotted-grid-pattern';

const meta = {
  title: 'Molécules/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/**
 * Empty state « Dossiers de formation » — reproduction exacte de
 * `TrainingActionEmptyState.tsx`.
 *
 * Layout pleine page :
 * - `DottedGridPattern` en fond absolu
 * - Spotlight `bg-white rounded-full aspect-square` derrière le contenu
 * - Illustration SVG blob (pas un carré) + titre + description + CTA
 */
export const TrainingActionEmpty: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div className="@container/main flex flex-1 flex-col gap-0 relative min-h-[600px]">
      <div className="z-0 absolute bottom-0 w-full h-full">
        <DottedGridPattern />
      </div>

      <header className="relative z-10 bg-background flex items-center justify-between border-b px-4 lg:px-6">
        <h1 className="text-2xl font-medium py-4 lg:py-6 flex items-center">
          Dossiers de formation
        </h1>
      </header>

      <main className="relative h-full flex flex-col items-center justify-center gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
        {/* Spotlight blanc circulaire — rounded-full + aspect-square */}
        <span
          aria-hidden="true"
          className="z-0 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full w-full lg:h-full lg:w-auto aspect-square scale-125 lg:scale-110"
        />

        <div className="relative z-1">
          <EmptyState
            illustration={
              <img src="/images/illustration-dossier.svg" width={159} height={160} alt="" />
            }
            title="Créez votre première action de formation"
            description={
              <>
                <p>Définissez vos objectifs, ajoutez vos sessions et structurez automatiquement votre dossier Qualiopi.</p>
                <p>On vous guide pas à pas… et vous êtes conforme dès le départ.</p>
              </>
            }
            action={
              <Button>
                <Plus className="h-4 w-4 opacity-50" />
                Créer un dossier
              </Button>
            }
          />
        </div>
      </main>
    </div>
  ),
};

/**
 * Empty state « Programmes de formation » — reproduction exacte de
 * `TrainingProgramEmptyState.tsx`.
 *
 * Même layout : spotlight `rounded-full aspect-square` + illustration blob violette.
 */
export const TrainingProgramEmpty: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div className="@container/main flex flex-1 flex-col gap-0 relative min-h-[600px]">
      <div className="z-0 absolute bottom-0 w-full h-full">
        <DottedGridPattern />
      </div>

      <header className="relative z-10 bg-background flex items-center justify-between border-b px-4 lg:px-6">
        <h1 className="text-2xl font-medium py-4 lg:py-6 flex items-center">
          Programmes de formation
        </h1>
      </header>

      <main className="relative h-full flex flex-col items-center justify-center gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
        <span
          aria-hidden="true"
          className="z-0 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full w-full lg:h-full lg:w-auto aspect-square scale-125 lg:scale-110"
        />

        <div className="relative z-1">
          <EmptyState
            illustration={
              <img src="/images/illustration-programme.svg" width={159} height={160} alt="" />
            }
            title="Créez votre premier programme de formation"
            description={
              <>
                <p>Structurez vos modules, définissez vos objectifs pédagogiques et organisez vos contenus de formation.</p>
                <p>Construisez des parcours cohérents et engageants pour vos apprenants.</p>
              </>
            }
            action={
              <Button>
                <Plus className="h-4 w-4 opacity-50" />
                Créer un programme
              </Button>
            }
          />
        </div>
      </main>
    </div>
  ),
};

/**
 * Composant EmptyState seul — avec illustration (sans layout page).
 * Montre le composant isolé tel qu'il s'utilise dans un contexte arbitraire.
 */
export const IllustrationOnly: Story = {
  render: () => (
    <EmptyState
      illustration={
        <img src="/images/illustration-dossier.svg" width={159} height={160} alt="" />
      }
      title="Créez votre première action de formation"
      description={
        <>
          <p>Définissez vos objectifs, ajoutez vos sessions et structurez automatiquement votre dossier Qualiopi.</p>
          <p>On vous guide pas à pas… et vous êtes conforme dès le départ.</p>
        </>
      }
      action={
        <Button>
          <Plus className="h-4 w-4 opacity-50" />
          Créer un dossier
        </Button>
      }
    />
  ),
};

/**
 * Fallback avec icône Lucide (sans illustration).
 * Utile pour les états vides secondaires (résultats de recherche, etc.)
 */
export const WithIcon: Story = {
  args: {
    icon: FolderOpen,
    title: 'Aucun dossier',
    description: 'Créez votre premier dossier de formation pour commencer à gérer vos actions de formation Qualiopi.',
    action: (
      <Button>
        <Plus className="size-4" />
        Créer un dossier
      </Button>
    ),
  },
};

/** Sans action (informatif uniquement) */
export const WithoutAction: Story = {
  args: {
    icon: Inbox,
    title: 'Aucun message',
    description: 'Vous n\u2019avez pas encore reçu de message. Les notifications apparaîtront ici.',
  },
};
