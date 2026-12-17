import { describe, expect, it } from 'vitest';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Heading from '@tiptap/extension-heading';
import Text from '@tiptap/extension-text';
import { Node } from '@tiptap/core';
import { ImageBlock } from '../extensions/ImageBlock';

// Le bloc Image sans sa vue React : seuls ses attributs et ses commandes comptent ici.
const PlainImage = Node.create({ ...ImageBlock.config, addNodeView: undefined });

function editorWithLogo(align: 'right' | null = null): Editor {
  return new Editor({
    extensions: [Document, Paragraph, Heading, Text, PlainImage],
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Feuille d’émargement' }] },
        { type: 'image', attrs: { variable: 'logo_organisme', src: null, width: null, align } },
      ],
    },
  });
}

describe('Bloc Image — à droite du bloc suivant', () => {
  it('se pose à droite et s’enregistre ainsi, puis revient sur sa ligne', () => {
    const editor = editorWithLogo();
    const imageAt = editor.state.doc.child(0).nodeSize;
    editor.commands.setNodeSelection(imageAt);

    expect(editor.commands.setImageAlign('right')).toBe(true);
    expect(editor.getJSON().content?.[1]?.attrs).toMatchObject({ variable: 'logo_organisme', align: 'right' });
    expect(editor.getHTML()).toContain('data-align="right"');

    expect(editor.commands.setImageAlign(null)).toBe(true);
    expect(editor.getJSON().content?.[1]?.attrs?.align).toBeNull();
    editor.destroy();
  });

  it('ne fait rien quand la sélection n’est pas une image', () => {
    const editor = editorWithLogo();
    editor.commands.setTextSelection(2);
    expect(editor.commands.setImageAlign('right')).toBe(false);
    editor.destroy();
  });

  it('relit l’alignement d’un document enregistré', () => {
    const editor = editorWithLogo('right');
    expect(editor.getJSON().content?.[1]?.attrs?.align).toBe('right');
    editor.destroy();
  });
});
