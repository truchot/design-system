import type { Editor } from '@tiptap/core';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

import { BlockActions } from '../../index';
import { PageBreakCommands, Page, PageDocument } from '../extensions/PageBreak';
import { PageFooter } from '../extensions/PageFooter';
import { StyledParagraph } from '../extensions/ParagraphStyle';
import { SignatureBlock } from '../extensions/SignatureBlock';
import { OrganizationLogo } from '../extensions/OrganizationLogo';
import { TemplateVariableNode } from '../extensions/TemplateVariableNode';
import { trainingVariables } from '../__fixtures__/trainingCatalog';
import type { TiptapDocument } from '../model/TemplateContent';
import { toEditorDocument } from '../templateVariableDocument';

/**
 * Pour les stories seulement : le schéma de l'éditeur de documents, sans la
 * mise en page des pages, pour montrer une pièce (la barre) branchée sur un
 * vrai éditeur.
 */
export const STORY_DOCUMENT: TiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'page',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Article 1 — Objet' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'La présente convention porte sur la formation {{training_title}}, d’une durée de {{training_hours}} heures.' }],
        },
        { type: 'pageFooter', content: [{ type: 'paragraph', content: [{ type: 'text', text: '{{org_name}}' }] }] },
      ],
    },
  ],
};

export function useStoryDocumentEditor(): Editor | null {
  return useEditor({
    immediatelyRender: false,
    injectCSS: false,
    extensions: [
      PageDocument,
      StarterKit.configure({ document: false, paragraph: false }),
      StyledParagraph,
      Page,
      PageBreakCommands,
      PageFooter,
      SignatureBlock,
      OrganizationLogo,
      BlockActions.configure({ containers: ['page', 'pageFooter'] }),
      TemplateVariableNode.configure({ getVariables: () => trainingVariables }),
    ],
    content: toEditorDocument(STORY_DOCUMENT),
    // Le curseur dans le paragraphe, pour que la barre montre la mise en forme.
    onCreate: ({ editor }) => {
      editor.commands.setTextSelection(25);
    },
  });
}
