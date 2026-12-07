import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold, Heading2, Italic, Link, Pilcrow } from '../icons';

import { VariableMenu } from '../overlays/variable-menu';
import {
  BlockActionsMenu,
  BlockMover,
  BlockToolbar,
  BlockToolbarButton,
  BlockToolbarGroup,
  BlockTypeMenu,
  MoreFormattingMenu,
} from './block-toolbar';
import { BLOCK_SHORTCUTS } from './block-actions';

const meta = {
  title: 'Organismes/Éditeurs/Briques/Barre d’outils',
  component: BlockToolbar,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          [
            'Barre des éditeurs de texte riche (e-mail, documents), à la manière de l’éditeur de blocs de WordPress : type et position du bloc, mise en forme, variables, options du bloc (⋮).',
            '',
            '**Se compose de** :',
            '- `BlockToolbar` : la barre, sur une ligne, qui défile si l’écran est étroit ;',
            '- `BlockToolbarGroup` : un segment nommé, séparé du précédent par un filet ;',
            '- `BlockToolbarButton` : le bouton d’outil, à bascule (Briques/Bouton d’outil) ;',
            '- `BlockTypeMenu` (Briques/Type de bloc) et `BlockMover` (Briques/Déplacement du bloc) ;',
            '- `MoreFormattingMenu` (Briques/Plus de mise en forme), `VariableMenu` (Briques/Menu des variables) ;',
            '- `BlockActionsMenu` (Briques/Options du bloc).',
            '',
            'Elle se pose dans `FloatingToolbar` (Briques/Barre flottante). Dans un éditeur, `BlockPositionControls` et `BlockOptionsMenu` la relient à TipTap.',
          ].join('\n'),
      },
    },
  },
} satisfies Meta<typeof BlockToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

const TYPES = [
  { id: 'paragraph', label: 'Paragraphe', icon: Pilcrow },
  { id: 'heading', label: 'Titre', icon: Heading2 },
];

function Example() {
  const [bold, setBold] = React.useState(true);
  const [italic, setItalic] = React.useState(false);
  const [strike, setStrike] = React.useState(false);
  const [type, setType] = React.useState(TYPES[0]);
  const noop = () => undefined;

  return (
    <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
      <BlockToolbar label="Mise en forme du modèle">
        <BlockToolbarGroup label="Bloc">
          <BlockTypeMenu choices={TYPES} active={type} onSelect={(id) => setType(TYPES.find((t) => t.id === id) ?? TYPES[0])} />
          <BlockMover
            canMoveUp={false}
            canMoveDown
            onMoveUp={noop}
            onMoveDown={noop}
            upShortcut={BLOCK_SHORTCUTS.moveUp}
            downShortcut={BLOCK_SHORTCUTS.moveDown}
          />
        </BlockToolbarGroup>
        <BlockToolbarGroup label="Mise en forme">
          <BlockToolbarButton label="Gras" shortcut="Mod-b" icon={Bold} pressed={bold} onClick={() => setBold(!bold)} />
          <BlockToolbarButton label="Italique" shortcut="Mod-i" icon={Italic} pressed={italic} onClick={() => setItalic(!italic)} />
          <BlockToolbarButton label="Lien" icon={Link} />
          <MoreFormattingMenu
            toggles={[{ label: 'Barré', shortcut: 'Mod-Shift-s', checked: strike, onToggle: () => setStrike(!strike) }]}
          />
        </BlockToolbarGroup>
        <BlockToolbarGroup label="Variables">
          <VariableMenu
            variables={[
              { key: 'org_name', label: 'Nom de l’organisme' },
              { key: 'training_title', label: 'Intitulé de la formation' },
            ]}
            onSelect={noop}
          />
        </BlockToolbarGroup>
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
    </div>
  );
}

export const Default: Story = {
  args: { label: 'Mise en forme du modèle', children: null },
  render: () => <Example />,
};
