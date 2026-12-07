import type { Meta, StoryObj } from '@storybook/react-vite';

import { EmailEditorToolbar } from './EmailEditorToolbar';
import type { EmailEditorFeatures } from './emailEditorFeatures';
import { STORY_FEATURES, StoryEmailSurface, useStoryEmailEditor, type StorySelection } from './_stories/StoryEmailSurface';

/**
 * La barre d'outils de l'éditeur d'e-mails, branchée sur un vrai éditeur : elle
 * suit le bloc où se trouve le curseur. Dans l'éditeur complet, elle flotte au
 * dessus de ce bloc (Briques/Barre flottante).
 *
 * **Se compose de**, segment par segment :
 * - **Bloc** : `BlockTypeMenu` (titre, paragraphe, listes, bouton) et `BlockPositionControls` (`BlockMover`) ;
 * - **Mise en forme** : `BlockToolbarButton` à bascule (gras, italique), `LinkPopover` (Éditeur d’e-mails/Lien), `MoreFormattingMenu` ;
 * - **Variables** : `VariableMenu` ;
 * - **Bouton**, curseur dans un bouton : `ButtonLinkPopover` (Éditeur d’e-mails/Bouton) ;
 * - **Insertion** : `InsertImageDialog` (Éditeur d’e-mails/Image) ;
 * - **Options du bloc** : `BlockOptionsMenu` (`BlockActionsMenu`).
 *
 * Un outil que l'usage n'autorise pas (`features`) n'est pas affiché.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Barre d’outils',
  component: EmailEditorToolbar,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof EmailEditorToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

function Example({ features, selection }: { features: EmailEditorFeatures; selection: StorySelection }) {
  const editor = useStoryEmailEditor(features, selection);
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
        <EmailEditorToolbar editor={editor} features={features} label="Mise en forme de l’e-mail" />
      </div>
      <StoryEmailSurface editor={editor} />
    </div>
  );
}

const args = { editor: null, features: STORY_FEATURES, label: 'Mise en forme de l’e-mail' };

/** Curseur dans un paragraphe : bloc, mise en forme, variables, insertion, options. */
export const InAParagraph: Story = {
  name: 'Dans un paragraphe',
  args,
  render: () => <Example features={STORY_FEATURES} selection="paragraph" />,
};

/** Curseur dans un bouton : la mise en forme laisse place au lien du bouton. */
export const InAButton: Story = {
  name: 'Dans un bouton',
  args,
  render: () => <Example features={STORY_FEATURES} selection="button" />,
};

/** Un usage sans variables ni images : ces outils disparaissent. */
export const Minimal: Story = {
  name: 'Usage réduit (ni variables, ni images)',
  args,
  render: () => <Example features={{ buttonTargets: 'https' }} selection="paragraph" />,
};
