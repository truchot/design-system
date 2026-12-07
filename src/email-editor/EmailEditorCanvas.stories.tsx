import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import type { EmailTiptapDocument } from './content';
import { EmailEditorCanvas } from './EmailEditorCanvas';
import type { EmailEditorFeatures } from './emailEditorFeatures';
import type { EmailTemplateTheme } from './emailTemplateTheme';

/**
 * L'éditeur d'e-mails écrit **dans le gabarit d'envoi** : l'application sert
 * son gabarit à une adresse de même origine (`previewUrl`), l'éditeur le charge
 * dans une iframe et remplace la cellule de sa carte par la surface de
 * rédaction. On rédige donc sur le rendu réel de l'e-mail.
 *
 * **Se compose de** :
 * - `EmailComposer` : l'iframe du gabarit, et l'éditeur TipTap monté dans sa carte ;
 * - `createEmailEditorExtensions` : le schéma (paragraphes, titres, listes, liens,
 *   `EmailButton`, `EmailImage`, `EmailVariable`) ;
 * - `FloatingToolbar` (Briques/Barre flottante) qui porte `EmailEditorToolbar`
 *   (Éditeur d’e-mails/Barre d’outils) au-dessus du bloc sélectionné ;
 * - `EmailTemplateTheme` (Éditeur d’e-mails/Thème du gabarit) : les classes et les
 *   couleurs du gabarit de l'application.
 *
 * L'objet se saisit à part, avec `EmailSubjectField` (Éditeur d’e-mails/Objet).
 * Les gabarits de ces stories sont dans `.storybook/public/`.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Éditeur complet',
  component: EmailEditorCanvas,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof EmailEditorCanvas>;

export default meta;
type Story = StoryObj<typeof meta>;

const INITIAL: EmailTiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Bonjour ' }, { type: 'emailVariable', attrs: { key: 'firstName' } }, { type: 'text', text: ',' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Votre session de formation commence le ' },
        { type: 'text', text: 'lundi 12 janvier', marks: [{ type: 'bold' }] },
        { type: 'text', text: '. Retrouvez le programme et les informations pratiques dans votre espace.' },
      ],
    },
    { type: 'emailButton', attrs: { href: 'https://www.example.com/espace' }, content: [{ type: 'text', text: 'Ouvrir mon espace' }] },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'À très vite,' }],
    },
  ],
};

const FEATURES: EmailEditorFeatures = {
  buttonTargets: 'https',
  variables: [
    { key: 'firstName', label: 'Prénom' },
    { key: 'lastName', label: 'Nom' },
    { key: 'trainingTitle', label: 'Intitulé de la formation' },
  ],
  // Pas de serveur ici : l'image choisie s'affiche depuis le navigateur.
  image: {
    upload: async (file) => ({ ok: true, url: URL.createObjectURL(file) }),
    maxBytes: 5 * 1024 * 1024,
    tooLargeMessage: 'L’image dépasse 5 Mo.',
  },
};

function Playground({ previewUrl, theme }: { previewUrl: string; theme?: EmailTemplateTheme }) {
  const [stored, setStored] = React.useState<unknown>(INITIAL);
  return (
    <div className="grid min-h-svh grid-cols-1 gap-6 bg-muted/40 p-6 xl:grid-cols-[1fr_360px]">
      <EmailEditorCanvas
        previewUrl={previewUrl}
        content={INITIAL}
        onUpdate={setStored}
        reloadToken={0}
        features={FEATURES}
        toolbarLabel="Mise en forme de l’e-mail"
        theme={theme}
      />
      <aside className="hidden xl:block">
        <p className="mb-2 text-sm font-medium">Ce que l’application reçoit</p>
        <pre className="max-h-[80svh] overflow-auto rounded-md border bg-background p-3 text-xs">
          {JSON.stringify(stored, null, 2)}
        </pre>
      </aside>
    </div>
  );
}

const args = {
  previewUrl: '/email-template.html',
  content: INITIAL,
  onUpdate: () => undefined,
  reloadToken: 0,
  features: FEATURES,
  toolbarLabel: 'Mise en forme de l’e-mail',
};

/** Le gabarit par défaut : carte `.email-card`, bouton `.email-button`. */
export const Default: Story = {
  args,
  render: () => <Playground previewUrl="/email-template.html" />,
};

/**
 * Le gabarit d'une autre application : ses classes portent le préfixe `acme`,
 * et le bouton, les liens et les variables prennent ses couleurs. Le thème est une prop.
 */
export const ThemedTemplate: Story = {
  name: 'Gabarit d’une autre application',
  args,
  render: () => (
    <Playground
      previewUrl="/acme-template.html"
      theme={{
        classPrefix: 'acme',
        accentColor: '#4338CA',
        variableBackground: '#E0E7FF',
        buttonBackground: '#4338CA',
        buttonColor: '#ffffff',
      }}
    />
  ),
};
