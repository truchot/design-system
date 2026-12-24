import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import type { EmailTiptapDocument } from './content';
import { EmailEditorCanvas } from './EmailEditorCanvas';
import { DEFAULT_EMAIL_TEMPLATE_THEME, emailTemplateClasses, type EmailTemplateTheme } from './emailTemplateTheme';
import { STORY_FEATURES } from './_stories/StoryEmailSurface';

/**
 * Le thème de l'éditeur d'e-mails, à essayer : chaque réglage repeint la
 * rédaction. Le gabarit de cette story est fabriqué à la volée avec le préfixe
 * choisi, comme le servirait l'application.
 */
type ThemeColors = Required<
  Pick<EmailTemplateTheme, 'classPrefix' | 'accentColor' | 'variableBackground' | 'buttonBackground' | 'buttonColor'>
>;
type ThemeArgs = ThemeColors & Pick<EmailTemplateTheme, 'buttonAlign' | 'buttonStyle' | 'typography'> & { pageBackground: string };

const meta: Meta<ThemeArgs> = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Thème du gabarit',
  parameters: { layout: 'fullscreen' },
  argTypes: {
    classPrefix: { control: 'text', description: 'Préfixe des classes du gabarit.' },
    accentColor: { control: 'color', description: 'Liens, contour du bloc sélectionné, texte des pastilles.' },
    variableBackground: { control: 'color', description: 'Fond des pastilles de variables.' },
    buttonBackground: { control: 'color', description: 'Fond du bouton.' },
    buttonColor: { control: 'color', description: 'Texte du bouton.' },
    buttonAlign: { control: 'inline-radio', options: ['left', 'center', 'right'], description: 'Place du bouton.' },
    buttonStyle: { control: 'object', description: 'Forme du bouton, en déclarations CSS.' },
    typography: { control: 'object', description: 'Typographie des paragraphes et des titres.' },
    pageBackground: { control: 'color', description: 'Fond du gabarit (propre à la story, pas au thème).' },
  },
};

export default meta;
type Story = StoryObj<ThemeArgs>;

const CONTENT: EmailTiptapDocument = {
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
        { type: 'text', text: 'Votre formation ' },
        { type: 'emailVariable', attrs: { key: 'trainingTitle' } },
        { type: 'text', text: ' commence lundi. Le ' },
        { type: 'text', text: 'programme détaillé', marks: [{ type: 'link', attrs: { href: 'https://www.example.com/programme' } }] },
        { type: 'text', text: ' est en ligne.' },
      ],
    },
    { type: 'emailButton', attrs: { href: 'https://www.example.com/espace' }, content: [{ type: 'text', text: 'Ouvrir mon espace' }] },
  ],
};

/** Un gabarit d'envoi minimal, avec les classes que le thème annonce. */
function templateHtml(theme: EmailTemplateTheme, pageBackground: string): string {
  const classes = emailTemplateClasses(theme);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
    body { margin: 0; background: ${pageBackground}; font-family: ui-sans-serif, system-ui, sans-serif; color: #1f2937; }
    .wrapper { padding: 32px 0; }
    table.${classes.card} { width: 600px; margin: 0 auto; background: #fffffe; border-radius: 12px; }
    table.${classes.card} td { padding: 32px 40px; font-size: 16px; line-height: 1.6; }
    .foot { text-align: center; font-size: 12px; color: #6b7280; padding-top: 24px; }
  </style></head><body><div class="wrapper">
    <table class="${classes.card}" role="presentation" cellpadding="0" cellspacing="0"><tbody><tr><td></td></tr></tbody></table>
    <div class="foot">Gabarit « ${theme.classPrefix} »</div>
  </div></body></html>`;
}

function ThemePlayground({ pageBackground, ...theme }: ThemeArgs) {
  // Un document servi depuis la page elle-même : même origine, comme l'aperçu de l'application.
  const previewUrl = React.useMemo(
    () => URL.createObjectURL(new Blob([templateHtml(theme, pageBackground)], { type: 'text/html' })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme.classPrefix, pageBackground],
  );
  return (
    <div className="p-6">
      <EmailEditorCanvas
        // Le thème est lu au montage de l'éditeur : le changer remonte l'éditeur.
        key={JSON.stringify(theme) + previewUrl}
        previewUrl={previewUrl}
        content={CONTENT}
        onUpdate={() => undefined}
        reloadToken={0}
        features={STORY_FEATURES}
        toolbarLabel="Mise en forme de l’e-mail"
        theme={theme}
      />
    </div>
  );
}

/** Le thème par défaut. Changez les réglages dans le panneau « Controls ». */
export const Playground: Story = {
  name: 'Essayer un thème',
  args: { ...(DEFAULT_EMAIL_TEMPLATE_THEME as ThemeColors), pageBackground: '#F4F1EC' },
  render: (args) => <ThemePlayground {...args} />,
};

/** Un autre gabarit : préfixe `acme`, couleurs indigo, bouton carré à gauche, titres en Georgia. */
export const Acme: Story = {
  name: 'Exemple : Acme',
  args: {
    classPrefix: 'acme',
    accentColor: '#4338CA',
    variableBackground: '#E0E7FF',
    buttonBackground: '#4338CA',
    buttonColor: '#ffffff',
    buttonAlign: 'left',
    buttonStyle: { 'border-radius': '0', border: '2px solid #1E1B4B' },
    typography: { heading: { fontSize: '30px', fontFamily: 'Georgia, serif' } },
    pageBackground: '#EEF2FF',
  },
  render: (args) => <ThemePlayground {...args} />,
};
