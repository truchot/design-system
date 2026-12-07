import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen, userEvent } from 'storybook/test';

import { BlockToolbar, BlockToolbarGroup } from '../editor/block-toolbar';
import { LinkPopover } from './LinkPopover';
import { STORY_FEATURES, StoryEmailSurface, useStoryEmailEditor } from './_stories/StoryEmailSurface';
import { linkVariablesOf } from './emailEditorFeatures';

/**
 * L'outil « Lien » de la barre et sa fenêtre. Une adresse qui ne commence pas
 * par `https://` est refusée dans la fenêtre ; un usage peut proposer en plus
 * ses variables de lien (`isLink`).
 *
 * **Se compose de** : `BlockToolbarButton` (enfoncé quand le curseur est dans
 * un lien), `Popover`, `LinkTargetField` (Éditeur d’e-mails/Cible d’un lien),
 * `FormError` et trois `Button` (Retirer, Annuler, Appliquer).
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Lien',
  component: LinkPopover,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof LinkPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

function Example({ withVariables }: { withVariables: boolean }) {
  const editor = useStoryEmailEditor();
  return (
    <div className="flex h-[420px] flex-col items-start gap-3">
      <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
        <BlockToolbar label="Mise en forme">
          <BlockToolbarGroup label="Mise en forme">
            <LinkPopover editor={editor} linkVariables={withVariables ? linkVariablesOf(STORY_FEATURES) : []} />
          </BlockToolbarGroup>
        </BlockToolbar>
      </div>
      <StoryEmailSurface editor={editor} />
    </div>
  );
}

const open = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Lien' }));
};

/** Une adresse web seule. */
export const Default: Story = {
  name: 'Adresse web',
  args: { editor: null, linkVariables: [] },
  render: () => <Example withVariables={false} />,
  play: open,
};

/** Avec les variables de lien de l'usage, à choisir dans une liste. */
export const WithLinkVariables: Story = {
  name: 'Avec variables de lien',
  args: { editor: null, linkVariables: [] },
  render: () => <Example withVariables />,
  play: open,
};
