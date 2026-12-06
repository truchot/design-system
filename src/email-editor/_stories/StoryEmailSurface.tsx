import * as React from 'react';
import type { Editor } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/react';

import type { EmailTiptapDocument } from '../content';
import { composerStyles } from '../EmailComposer';
import { createEmailEditorExtensions } from '../emailEditorExtensions';
import type { EmailEditorFeatures } from '../emailEditorFeatures';

/**
 * Pour les stories seulement : l'éditeur d'e-mails monté dans la page plutôt
 * que dans l'iframe du gabarit, pour montrer une pièce (barre, fenêtre) avec un
 * vrai éditeur derrière, sans servir de gabarit.
 */
export const STORY_FEATURES: EmailEditorFeatures = {
  buttonTargets: 'https',
  variables: [
    { key: 'firstName', label: 'Prénom' },
    { key: 'trainingTitle', label: 'Intitulé de la formation' },
    { key: 'accessUrl', label: 'Lien d’accès à l’espace', isLink: true },
  ],
  image: {
    upload: async (file) => ({ ok: true, url: URL.createObjectURL(file) }),
    maxBytes: 5 * 1024 * 1024,
    tooLargeMessage: 'L’image dépasse 5 Mo.',
  },
};

export const STORY_CONTENT: EmailTiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Bonjour ' },
        { type: 'emailVariable', attrs: { key: 'firstName' } },
        { type: 'text', text: ', votre formation commence ' },
        { type: 'text', text: 'lundi', marks: [{ type: 'bold' }] },
        { type: 'text', text: '.' },
      ],
    },
    { type: 'emailButton', attrs: { href: 'https://www.example.com/espace' }, content: [{ type: 'text', text: 'Ouvrir mon espace' }] },
  ],
};

/** Où poser le curseur au montage : dans le paragraphe, ou sur le bouton. */
export type StorySelection = 'paragraph' | 'button';

export function useStoryEmailEditor(features: EmailEditorFeatures = STORY_FEATURES, selection: StorySelection = 'paragraph'): Editor | null {
  const [extensions] = React.useState(() => createEmailEditorExtensions(features));
  return useEditor({
    immediatelyRender: false,
    injectCSS: false,
    extensions,
    content: STORY_CONTENT,
    onCreate: ({ editor }) => {
      // Dans le paragraphe : après « Bonjour » ; sur le bouton : dans son texte.
      const paragraphEnd = editor.state.doc.child(0).nodeSize;
      editor.commands.setTextSelection(selection === 'paragraph' ? 4 : paragraphEnd + 3);
    },
  });
}

/** La surface de rédaction, avec la feuille que l'éditeur pose dans le gabarit. */
export function StoryEmailSurface({ editor }: { editor: Editor | null }) {
  return (
    <div className="w-[560px] rounded-xl border bg-white p-8 text-[#1f2937]">
      <style>{composerStyles()}</style>
      <EditorContent editor={editor} />
    </div>
  );
}
