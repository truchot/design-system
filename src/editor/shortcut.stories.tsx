import type { Meta, StoryObj } from '@storybook/react-vite';

import { BLOCK_SHORTCUTS } from './block-actions';
import { ShortcutKeys } from './shortcut';

/**
 * Un raccourci clavier, écrit touche par touche pour la plateforme de
 * l'utilisateur : `Mod-b` donne ⌘ B sur un Mac, Ctrl B ailleurs. Les menus de
 * la barre le calent à droite de chaque entrée.
 */
const LABELS: Record<keyof typeof BLOCK_SHORTCUTS, string> = {
  copy: 'Copier le bloc',
  cut: 'Couper le bloc',
  duplicate: 'Dupliquer le bloc',
  insertBefore: 'Insérer un bloc avant',
  insertAfter: 'Insérer un bloc après',
  remove: 'Supprimer le bloc',
  moveUp: 'Monter le bloc',
  moveDown: 'Descendre le bloc',
};

const meta = {
  title: 'Organismes/Éditeurs/Briques/Raccourci clavier',
  component: ShortcutKeys,
  tags: ['autodocs'],
  args: { shortcut: 'Mod-b' },
} satisfies Meta<typeof ShortcutKeys>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Les raccourcis des actions sur un bloc. */
export const BlockShortcuts: Story = {
  name: 'Raccourcis des blocs',
  render: () => (
    <dl className="grid grid-cols-[auto_auto] gap-x-8 gap-y-2 text-sm">
      {(Object.keys(BLOCK_SHORTCUTS) as (keyof typeof BLOCK_SHORTCUTS)[]).map((name) => (
        <div key={name} className="contents">
          <dt className="text-muted-foreground">{LABELS[name]}</dt>
          <dd>
            <ShortcutKeys shortcut={BLOCK_SHORTCUTS[name]} />
          </dd>
        </div>
      ))}
    </dl>
  ),
};
