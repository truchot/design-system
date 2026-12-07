import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen, userEvent } from 'storybook/test';

import { BlockToolbar, BlockToolbarGroup } from '../editor/block-toolbar';
import { InsertImageDialog } from './InsertImageDialog';
import { STORY_FEATURES } from './_stories/StoryEmailSurface';

/**
 * L'outil « Image » et sa fenêtre : un fichier, déposé ou choisi, et son
 * texte alternatif. L'envoi du fichier est celui de l'application
 * (`features.image.upload`) ; il renvoie l'adresse de l'image, ou un refus.
 * Sur une image déjà posée, la même fenêtre ne modifie que le texte
 * alternatif (`editingAltText`).
 *
 * **Se compose de** : `BlockToolbarButton`, `Dialog`, `FileDropzone`,
 * `Field`/`Input`, `FormError`, `Button`.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Image',
  component: InsertImageDialog,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof InsertImageDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

const upload = STORY_FEATURES.image ?? { upload: async () => ({ ok: false as const, error: '' }), maxBytes: 0, tooLargeMessage: '' };

function Example({ editing }: { editing: boolean }) {
  const [alt, setAlt] = React.useState('Le programme de la formation');
  return (
    <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
      <BlockToolbar label="Insertion">
        <BlockToolbarGroup label="Insertion">
          <InsertImageDialog
            upload={upload}
            onInsert={() => undefined}
            editingAltText={editing ? alt : undefined}
            onAltTextChange={editing ? setAlt : undefined}
          />
        </BlockToolbarGroup>
      </BlockToolbar>
    </div>
  );
}

const openDialog = async () => {
  const [trigger] = await screen.findAllByRole('button');
  if (trigger) await userEvent.click(trigger);
};

/** Insérer une image. */
export const Insert: Story = {
  name: 'Insérer une image',
  args: { upload, onInsert: () => undefined },
  render: () => <Example editing={false} />,
  play: openDialog,
};

/** Une image sélectionnée : seul son texte alternatif se modifie. */
export const EditAltText: Story = {
  name: 'Modifier le texte alternatif',
  args: { upload, onInsert: () => undefined },
  render: () => <Example editing />,
  play: openDialog,
};
