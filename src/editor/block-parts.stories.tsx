import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading2, List, ListOrdered, MousePointerClick, Pilcrow } from '../icons';

import { BLOCK_SHORTCUTS } from './block-actions';
import { BlockActionsMenu, BlockMover, BlockToolbar, BlockToolbarGroup, BlockTypeMenu, MoreFormattingMenu } from './block-toolbar';

/**
 * Les segments que la barre d'outils assemble, chacun seul. Aucun ne connaît
 * TipTap : ils reçoivent un état et des rappels.
 */
const meta = {
  title: 'Organismes/Éditeurs/Briques/Segments de la barre',
  component: BlockToolbar,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BlockToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

const args = { label: 'Barre', children: null };
const noop = () => undefined;

const TYPES = [
  { id: 'heading', label: 'Titre', icon: Heading2 },
  { id: 'paragraph', label: 'Paragraphe', icon: Pilcrow },
  { id: 'bulletList', label: 'Liste à puces', icon: List },
  { id: 'orderedList', label: 'Liste numérotée', icon: ListOrdered },
  { id: 'button', label: 'Bouton', icon: MousePointerClick },
];

function TypeExample() {
  const [active, setActive] = React.useState(TYPES[1]);
  return (
    <BlockToolbar label="Bloc">
      <BlockToolbarGroup label="Bloc">
        <BlockTypeMenu choices={TYPES} active={active} onSelect={(id) => setActive(TYPES.find((t) => t.id === id) ?? TYPES[1])} />
      </BlockToolbarGroup>
    </BlockToolbar>
  );
}

/**
 * `BlockTypeMenu` : l'icône du type du bloc, et le menu des types vers
 * lesquels le convertir. Se compose de `BlockToolbarButton` et `DropdownMenu`.
 */
export const BlockType: Story = {
  name: 'Type de bloc',
  args,
  render: () => <TypeExample />,
};

/**
 * `BlockMover` : deux flèches empilées, grisées au bout du document. Se
 * compose de deux `BlockToolbarButton`.
 */
export const Mover: Story = {
  name: 'Déplacement du bloc',
  args,
  render: () => (
    <BlockToolbar label="Bloc">
      <BlockToolbarGroup label="Premier bloc">
        <BlockMover canMoveUp={false} canMoveDown onMoveUp={noop} onMoveDown={noop} upShortcut={BLOCK_SHORTCUTS.moveUp} downShortcut={BLOCK_SHORTCUTS.moveDown} />
      </BlockToolbarGroup>
      <BlockToolbarGroup label="Bloc du milieu">
        <BlockMover canMoveUp canMoveDown onMoveUp={noop} onMoveDown={noop} upShortcut={BLOCK_SHORTCUTS.moveUp} downShortcut={BLOCK_SHORTCUTS.moveDown} />
      </BlockToolbarGroup>
      <BlockToolbarGroup label="Dernier bloc">
        <BlockMover canMoveUp canMoveDown={false} onMoveUp={noop} onMoveDown={noop} upShortcut={BLOCK_SHORTCUTS.moveUp} downShortcut={BLOCK_SHORTCUTS.moveDown} />
      </BlockToolbarGroup>
    </BlockToolbar>
  ),
};

function MoreExample() {
  const [strike, setStrike] = React.useState(false);
  const [underline, setUnderline] = React.useState(true);
  return (
    <BlockToolbar label="Mise en forme">
      <BlockToolbarGroup label="Mise en forme">
        <MoreFormattingMenu
          toggles={[
            { label: 'Barré', shortcut: 'Mod-Shift-s', checked: strike, onToggle: () => setStrike(!strike) },
            { label: 'Souligné', shortcut: 'Mod-u', checked: underline, onToggle: () => setUnderline(!underline) },
          ]}
        />
      </BlockToolbarGroup>
    </BlockToolbar>
  );
}

/**
 * `MoreFormattingMenu` : le chevron des marques moins courantes, cochées
 * quand elles sont actives. Se compose de `BlockToolbarButton` et des cases
 * de `DropdownMenu`.
 */
export const MoreFormatting: Story = {
  name: 'Plus de mise en forme',
  args,
  render: () => <MoreExample />,
};

/**
 * `BlockActionsMenu` : le menu ⋮ des actions sur le bloc, raccourcis calés à
 * droite, l'action destructrice séparée. Se compose de `BlockToolbarButton`,
 * `DropdownMenu` et `ShortcutKeys`.
 */
export const Actions: Story = {
  name: 'Options du bloc',
  args,
  render: () => (
    <BlockToolbar label="Bloc">
      <BlockToolbarGroup label="Options du bloc">
        <BlockActionsMenu
          actions={[
            { label: 'Copier', shortcut: BLOCK_SHORTCUTS.copy, onSelect: noop },
            { label: 'Couper', shortcut: BLOCK_SHORTCUTS.cut, onSelect: noop },
            { label: 'Dupliquer', shortcut: BLOCK_SHORTCUTS.duplicate, onSelect: noop },
            { label: 'Insérer avant', shortcut: BLOCK_SHORTCUTS.insertBefore, onSelect: noop },
            { label: 'Insérer après', shortcut: BLOCK_SHORTCUTS.insertAfter, onSelect: noop },
            { label: 'Supprimer', shortcut: BLOCK_SHORTCUTS.remove, onSelect: noop, destructive: true, separated: true },
          ]}
        />
      </BlockToolbarGroup>
    </BlockToolbar>
  ),
};
