import '@testing-library/jest-dom/vitest';

import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Editor } from '@tiptap/core';
import { afterEach, describe, expect, it } from 'vitest';

import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';

import { createEmailEditorExtensions } from '../emailEditorExtensions';
import { EmailEditorToolbar } from '../EmailEditorToolbar';

/**
 * La barre et l'éditeur réels : curseur dans un bouton, la fenêtre du bouton
 * en modifie le lien, et le texte tapé dans le bouton n'est pas touché.
 */

const FEATURES = { buttonTargets: 'https' } as const;

function editorWithParagraphAndButton(): Editor {
  return new Editor({
    extensions: createEmailEditorExtensions(FEATURES),
    content: {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Bonjour' }] },
        {
          type: EMAIL_EDITOR_NODE.button,
          attrs: { href: 'https://example.com' },
          content: [{ type: 'text', text: 'Découvrir' }],
        },
      ],
    },
  });
}

/** Position du texte du bouton, deuxième bloc : après le paragraphe et l'ouverture du bouton. */
function insideButton(editor: Editor): number {
  return editor.state.doc.child(0).nodeSize + 2;
}

describe('Feature: la barre modifie le lien du bouton sous le curseur', () => {
  afterEach(() => {
    cleanup();
  });

  describe('Given: le curseur dans le texte du bouton', () => {
    describe('When: on change son lien dans la fenêtre du bouton', () => {
      it('Then: le bouton pointe vers la nouvelle adresse, et son texte est inchangé', async () => {
        const editor = editorWithParagraphAndButton();
        render(<EmailEditorToolbar editor={editor} features={FEATURES} label="Mise en forme" />);
        act(() => {
          editor.commands.setTextSelection(insideButton(editor));
        });

        await userEvent.click(screen.getByRole('button', { name: 'Modifier le lien du bouton' }));
        expect(screen.getByLabelText('Lien')).toHaveValue('https://example.com');
        await userEvent.clear(screen.getByLabelText('Lien'));
        await userEvent.type(screen.getByLabelText('Lien'), 'https://example.com/nouveautes');
        await userEvent.click(screen.getByRole('button', { name: /Enregistrer$/ }));

        expect(editor.getJSON().content?.[1]).toEqual({
          type: EMAIL_EDITOR_NODE.button,
          attrs: { href: 'https://example.com/nouveautes' },
          content: [{ type: 'text', text: 'Découvrir' }],
        });
      });
    });
  });

  describe('Given: le curseur dans le paragraphe', () => {
    describe('When: la barre est affichée', () => {
      it('Then: elle ne propose ni d’insérer un bouton ni de modifier un lien : le bouton se choisit dans le sélecteur de bloc', () => {
        const editor = editorWithParagraphAndButton();
        render(<EmailEditorToolbar editor={editor} features={FEATURES} label="Mise en forme" />);
        act(() => {
          editor.commands.setTextSelection(2);
        });

        expect(screen.queryByRole('button', { name: 'Insérer un bouton' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Modifier le lien du bouton' })).not.toBeInTheDocument();
      });
    });
  });
});
