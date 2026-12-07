import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold, Italic, Link } from '../icons';

import { BlockToolbar, BlockToolbarButton, BlockToolbarGroup } from '../editor/block-toolbar';
import { FloatingToolbar } from './floating-toolbar';

/**
 * La barre qui flotte au-dessus du bloc sélectionné. L'éditeur lui donne le
 * rectangle du bloc (`anchor`, dans le repère du conteneur) ; elle se pose
 * au-dessus, ou dessous s'il n'y a pas la place, sans sortir du conteneur.
 */
const meta = {
  title: 'Organismes/Éditeurs/Briques/Barre flottante',
  component: FloatingToolbar,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FloatingToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

const BLOCK = { top: 120, left: 40, width: 420, height: 72 };

export const Default: Story = {
  args: { anchor: BLOCK, children: null },
  render: (args) => (
    <div className="relative h-72 w-[560px] rounded-lg border bg-background">
      <div
        className="absolute rounded-md border-2 border-dashed border-primary/40 p-3 text-sm text-muted-foreground"
        style={{ top: args.anchor.top, left: args.anchor.left, width: args.anchor.width, height: args.anchor.height }}
      >
        Le bloc sélectionné
      </div>
      <FloatingToolbar anchor={args.anchor}>
        <BlockToolbar label="Mise en forme">
          <BlockToolbarGroup label="Mise en forme">
            <BlockToolbarButton label="Gras" shortcut="Mod-b" icon={Bold} pressed />
            <BlockToolbarButton label="Italique" shortcut="Mod-i" icon={Italic} />
            <BlockToolbarButton label="Lien" icon={Link} />
          </BlockToolbarGroup>
        </BlockToolbar>
      </FloatingToolbar>
    </div>
  ),
};

/** Collé en haut du conteneur : la barre passe sous le bloc. */
export const BelowTheBlock: Story = {
  name: 'Sous le bloc, faute de place',
  args: { anchor: { ...BLOCK, top: 12 }, children: null },
  render: Default.render,
};
