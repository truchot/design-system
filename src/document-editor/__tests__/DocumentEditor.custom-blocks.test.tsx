import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { Table } from '../../icons';
import { DocumentEditor } from '../DocumentEditor';
import { blockMenuChoices } from '../DocumentEditorToolbar';
import { DOCUMENT_EDITOR_BLOCKS } from '../blocks';
import { CustomBlockCommands, customBlockNode, type DocumentCustomBlock } from '../extensions/CustomBlock';
import type { TiptapDocument } from '../model/TemplateContent';

const LEARNERS_TABLE: DocumentCustomBlock = {
  name: 'learnersTable',
  label: 'Tableau des apprenants',
  icon: Table,
  render: () => <table aria-label="Tableau des apprenants"><tbody><tr><td>Prénom</td></tr></tbody></table>,
};

const withBlock: TiptapDocument = {
  type: 'doc',
  content: [{ type: 'page', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Avant' }] }, { type: 'learnersTable' }] }],
};

afterEach(cleanup);

const labels = (choices: { label: string }[]) => choices.map((choice) => choice.label);
const PARAGRAPH = { id: 'paragraph', label: 'Paragraphe', icon: Table };

describe('DocumentEditor — la liste des blocs', () => {
  it('sans liste, le menu propose tous les blocs de l’éditeur', () => {
    expect(labels(blockMenuChoices(DOCUMENT_EDITOR_BLOCKS, PARAGRAPH, false))).toEqual([
      'Paragraphe', 'Titre 1', 'Titre 2', 'Titre 3', 'Titre 4', 'Liste à puces', 'Liste numérotée', 'Image', 'Saut de page',
    ]);
  });

  it('avec une liste, le menu propose ces blocs seuls, dans cet ordre, ceux de l’application compris', () => {
    expect(labels(blockMenuChoices(['paragraph', 'headings', LEARNERS_TABLE, 'image'], PARAGRAPH, false))).toEqual([
      'Paragraphe', 'Titre 1', 'Titre 2', 'Titre 3', 'Titre 4', 'Tableau des apprenants', 'Image',
    ]);
  });

  it('sur un bloc de l’application ou une image, pas de saut de page', () => {
    expect(labels(blockMenuChoices(['paragraph', LEARNERS_TABLE, 'pageBreak'], PARAGRAPH, true))).toEqual(['Paragraphe', 'Tableau des apprenants']);
  });
});

describe('DocumentEditor — blocs de l’application', () => {
  it('montre un bloc de l’application là où le document le pose, tel que l’application le dessine', async () => {
    render(<DocumentEditor content={withBlock} onUpdate={() => {}} blocks={['paragraph', LEARNERS_TABLE]} />);

    await waitFor(() => expect(screen.getByRole('table', { name: 'Tableau des apprenants' })).toBeTruthy());
    expect(screen.getByText('Avant')).toBeTruthy();
  });

  it('insère le bloc au curseur, à la place d’un paragraphe vide, et l’enregistre sous son nom', () => {
    const editor = new Editor({
      extensions: [Document, Paragraph, Text, CustomBlockCommands, customBlockNode({ ...LEARNERS_TABLE, render: () => null })],
      content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Avant' }] }, { type: 'paragraph' }] },
    });
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);

    expect(editor.commands.insertCustomBlock('learnersTable')).toBe(true);
    expect(editor.getJSON().content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'Avant' }] },
      { type: 'learnersTable' },
    ]);
    expect(editor.commands.insertCustomBlock('inconnu')).toBe(false);
    editor.destroy();
  });

  it('refuse un nom que l’éditeur garde pour ses propres blocs', () => {
    expect(() => customBlockNode({ ...LEARNERS_TABLE, name: 'image' })).toThrow(/réservé/);
  });
});
