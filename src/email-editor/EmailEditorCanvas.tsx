'use client';

import * as React from 'react';
import type { EmailTiptapDocument } from './content/EmailContent';
import { FloatingToolbar } from '../index';
import type { Editor } from '@tiptap/core';

import { EmailComposer, type EmailBlockRect } from './EmailComposer';
import { createEmailEditorExtensions } from './emailEditorExtensions';
import type { EmailEditorFeatures } from './emailEditorFeatures';
import { EmailEditorToolbar } from './EmailEditorToolbar';
import type { EmailTemplateTheme } from './emailTemplateTheme';
import { useEmailTemplateTheme } from './EmailTemplateThemeProvider';

export interface EmailEditorCanvasProps {
  /** Route d'aperçu servie en document séparé : le gabarit réel de l'e-mail. */
  previewUrl: string;
  /** Document reconstruit depuis les blocs enregistrés. */
  content: EmailTiptapDocument;
  /** Appelé à chaque frappe, avec le document courant. */
  onUpdate: (document: unknown) => void;
  /** Change de valeur après chaque enregistrement, pour recharger le rendu réel. */
  reloadToken: number;
  /** Ce que l'usage autorise : images, variables, cibles des boutons. */
  features: EmailEditorFeatures;
  /** Nom accessible de la barre d'outils. */
  toolbarLabel: string;
  /** Le contrat avec le gabarit d'envoi : voir `EmailTemplateTheme`. Celui du provider s'il est absent. */
  theme?: EmailTemplateTheme;
}

/**
 * Surface de rédaction : le gabarit réel de l'e-mail, et la barre d'outils qui
 * flotte au-dessus du bloc sélectionné.
 *
 * La barre flotte à la manière de Gutenberg. Elle reste dans la page plutôt que
 * dans le gabarit : l'y mettre polluerait le document que l'on cherche
 * justement à montrer tel qu'il partira.
 *
 * Le repère est le conteneur, qui enveloppe l'iframe et rien d'autre — les
 * coordonnées remontées sont celles du document du gabarit, et l'iframe ne
 * défile jamais.
 */
export function EmailEditorCanvas({
  previewUrl,
  content,
  onUpdate,
  reloadToken,
  features,
  toolbarLabel,
  theme: themeProp,
}: EmailEditorCanvasProps) {
  const providedTheme = useEmailTemplateTheme();
  const theme = themeProp ?? providedTheme;
  const [editor, setEditor] = React.useState<Editor | null>(null);
  const [blockRect, setBlockRect] = React.useState<EmailBlockRect | null>(null);
  // Construit une fois : le compositeur ne lit le schéma qu'au montage.
  const [extensions] = React.useState(() => createEmailEditorExtensions(features, theme));

  return (
    <div className="relative">
      <EmailComposer
        previewUrl={previewUrl}
        extensions={extensions}
        content={content}
        onUpdate={onUpdate}
        onEditorChange={setEditor}
        onBlockRect={setBlockRect}
        reloadToken={reloadToken}
        theme={theme}
      />

      {blockRect !== null && (
        <FloatingToolbar anchor={blockRect}>
          <EmailEditorToolbar editor={editor} features={features} label={toolbarLabel} />
        </FloatingToolbar>
      )}
    </div>
  );
}
