import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold, Image, Italic, Link, Variable } from '../icons';

import { BlockToolbar, BlockToolbarButton, BlockToolbarGroup } from './block-toolbar';

/**
 * L'outil de la barre : une icône, une bulle qui le nomme avec son raccourci.
 * À bascule (`pressed`) pour une marque comme le gras, il est alors enfoncé.
 * Il transmet ses propriétés au bouton, ce qui en fait aussi le déclencheur
 * des menus et des fenêtres de la barre (`asChild`).
 *
 * **Se compose de** : `Button` (variante `ghost`, taille `xs`), `Tooltip`, et
 * le raccourci formaté par `formatShortcut` (Briques/Raccourci clavier).
 */
const meta = {
  title: 'Organismes/Éditeurs/Briques/Bouton d’outil',
  component: BlockToolbarButton,
  tags: ['autodocs'],
  args: { label: 'Gras', shortcut: 'Mod-b', icon: Bold },
  argTypes: { icon: { control: false } },
  decorators: [
    (Story) => (
      <div className="rounded-lg border border-toolbar-border bg-card p-1 shadow-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BlockToolbarButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Au repos. */
export const Default: Story = {};

/** Bascule enfoncée : la marque est active là où se trouve le curseur. */
export const Pressed: Story = {
  name: 'Bascule enfoncée',
  args: { pressed: true },
};

/** Désactivé : la bulle dit quand même ce que fait l'outil. */
export const Disabled: Story = {
  name: 'Désactivé',
  args: { label: 'Insérer une image', icon: Image, shortcut: undefined, disabled: true },
};

/** Avec un texte, pour un outil qu'une icône seule ne dit pas assez. */
export const WithText: Story = {
  name: 'Avec texte',
  args: { label: 'Variables', icon: Variable, shortcut: undefined, text: 'Variables' },
};

/** Avec un chevron : l'outil ouvre un menu. */
export const WithMenu: Story = {
  name: 'Ouvre un menu',
  args: { label: 'Variables', icon: Variable, shortcut: undefined, text: 'Variables', menu: true },
};

function TogglesExample() {
  const [bold, setBold] = React.useState(true);
  const [italic, setItalic] = React.useState(false);
  return (
    <BlockToolbar label="Mise en forme">
      <BlockToolbarGroup label="Mise en forme">
        <BlockToolbarButton label="Gras" shortcut="Mod-b" icon={Bold} pressed={bold} onClick={() => setBold(!bold)} />
        <BlockToolbarButton label="Italique" shortcut="Mod-i" icon={Italic} pressed={italic} onClick={() => setItalic(!italic)} />
        <BlockToolbarButton label="Lien" icon={Link} />
      </BlockToolbarGroup>
    </BlockToolbar>
  );
}

/** Les bascules côte à côte, à cliquer. */
export const Toggles: Story = {
  name: 'Bascules en action',
  render: () => <TogglesExample />,
};
