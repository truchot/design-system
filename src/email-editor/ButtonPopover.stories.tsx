import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MousePointerClick } from '../icons';
import { screen, userEvent } from 'storybook/test';

import { BlockToolbar, BlockToolbarButton, BlockToolbarGroup } from '../editor/block-toolbar';
import { ButtonLinkPopover, MakeButtonPopover, type ButtonTargets } from './ButtonPopover';

/**
 * Les fenêtres du bloc bouton.
 *
 * - `MakeButtonPopover` : un paragraphe devient un bouton (menu « Type de
 *   bloc » → Bouton) ; on y donne son texte et sa cible.
 * - `ButtonLinkPopover` : la cible d'un bouton déjà posé, depuis l'outil
 *   « Modifier le lien du bouton » ; son texte, lui, se tape dans le bouton.
 *
 * Les cibles permises viennent de l'usage : `'https'`, ou une liste de
 * variables de lien (`buttonTargets: 'link-variables'`).
 *
 * **Se compose de** : `Popover`, `Field`/`Input` pour le texte,
 * `LinkTargetField` pour la cible, `FormError`, `Button`.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Bouton',
  component: ButtonLinkPopover,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof ButtonLinkPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIABLES: ButtonTargets = [
  { key: 'accessUrl', label: 'Lien d’accès à l’espace', isLink: true },
  { key: 'signatureUrl', label: 'Lien de signature', isLink: true },
];

function MakeExample({ targets }: { targets: ButtonTargets }) {
  const [open, setOpen] = React.useState(true);
  const [made, setMade] = React.useState<string | null>(null);
  return (
    <div className="flex h-[420px] flex-col items-start gap-3">
      <MakeButtonPopover targets={targets} open={open} onOpenChange={setOpen} initialLabel="Ouvrir mon espace" onMake={({ label, href }) => setMade(`${label} → ${href}`)}>
        <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
          <BlockToolbar label="Bloc">
            <BlockToolbarGroup label="Bloc">
              <BlockToolbarButton label="Faire un bouton" icon={MousePointerClick} onClick={() => setOpen(true)} />
            </BlockToolbarGroup>
          </BlockToolbar>
        </div>
      </MakeButtonPopover>
      {made && <p className="text-sm text-muted-foreground">Bouton créé : {made}</p>}
    </div>
  );
}

function LinkExample({ targets }: { targets: ButtonTargets }) {
  const [href, setHref] = React.useState(targets === 'https' ? 'https://www.example.com/espace' : '{{accessUrl}}');
  return (
    <div className="flex h-[420px] flex-col items-start gap-3">
      <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
        <BlockToolbar label="Bouton">
          <BlockToolbarGroup label="Bouton">
            <ButtonLinkPopover targets={targets} href={href} onHrefChange={setHref} />
          </BlockToolbarGroup>
        </BlockToolbar>
      </div>
      <p className="text-sm text-muted-foreground">Cible actuelle : {href}</p>
    </div>
  );
}

const args = { targets: 'https' as ButtonTargets, href: '', onHrefChange: () => undefined };

/** Faire un bouton : son texte et une adresse web. */
export const Make: Story = {
  name: 'Faire un bouton',
  args,
  render: () => <MakeExample targets="https" />,
};

/** Faire un bouton dont la cible est une variable de lien. */
export const MakeWithVariables: Story = {
  name: 'Faire un bouton (variables de lien)',
  args,
  render: () => <MakeExample targets={VARIABLES} />,
};

/** Modifier la cible d'un bouton déjà posé. */
export const EditLink: Story = {
  name: 'Modifier le lien du bouton',
  args,
  render: () => <LinkExample targets="https" />,
  play: async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Modifier le lien du bouton' }));
  },
};
