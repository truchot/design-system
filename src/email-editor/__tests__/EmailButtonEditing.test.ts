import { Editor } from '@tiptap/core';
import { NodeSelection } from '@tiptap/pm/state';
import { afterAll, describe, expect, it } from 'vitest';

import { EmailContent, type EmailTiptapNode } from '../content/EmailContent';
import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';

import { createEmailEditorExtensions } from '../emailEditorExtensions';

/**
 * Le texte d'un bouton se tape dans le bouton, et le bouton se comporte au
 * clavier comme un paragraphe : vidé, il reste en place, et un retour arrière
 * de plus supprime sa ligne. Seule différence voulue : rien ne fusionne entre
 * un bouton et son voisin, car la fusion perdrait le lien du bouton, ou les
 * marques et les variables du paragraphe.
 *
 * Les touches sont de vrais événements clavier, reçus par l'éditeur comme dans
 * le navigateur : la commande `keyboardShortcut` de TipTap ne rejoue que les
 * modifications du document, et perdrait la sélection. L'effacement d'un
 * caractère au milieu du texte, laissé au navigateur, est fait ici par une
 * suppression de plage.
 */

const HREF = 'https://example.com/nouveautes';

function button(text: string): EmailTiptapNode {
  return text === ''
    ? { type: EMAIL_EDITOR_NODE.button, attrs: { href: HREF } }
    : { type: EMAIL_EDITOR_NODE.button, attrs: { href: HREF }, content: [{ type: 'text', text }] };
}

function paragraph(text: string): EmailTiptapNode {
  return text === '' ? { type: 'paragraph' } : { type: 'paragraph', content: [{ type: 'text', text }] };
}

// Chaque éditeur monté est détruit en fin de fichier : sinon l'observateur de
// ProseMirror se réveille après la fin de l'environnement jsdom.
const mounted: Editor[] = [];
afterAll(() => mounted.forEach((editor) => editor.destroy()));

function mount(blocks: EmailTiptapNode[]): Editor {
  const editor = new Editor({
    extensions: createEmailEditorExtensions({
      buttonTargets: 'https',
      variables: [{ key: 'firstName', label: 'Prénom' }],
    }),
    content: { type: 'doc', content: blocks },
  });
  mounted.push(editor);
  return editor;
}

/** Appuie sur une touche, comme au clavier : l'éditeur reçoit l'événement. */
function press(editor: Editor, key: string, modifiers: { shiftKey?: boolean; ctrlKey?: boolean } = {}): void {
  editor.view.dom.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers }));
}

/** Colle du HTML à la place de la sélection, par le chemin du presse-papiers. */
function paste(editor: Editor, html: string): void {
  editor.view.pasteHTML(html, new Event('paste') as ClipboardEvent);
}

/** Place le curseur au début ou à la fin du texte du bloc de rang `index`. */
function placeCursor(editor: Editor, index: number, edge: 'start' | 'end'): void {
  let position = 1;
  for (let rank = 0; rank < index; rank += 1) {
    position += editor.state.doc.child(rank).nodeSize;
  }
  editor.commands.setTextSelection(edge === 'start' ? position : position + editor.state.doc.child(index).content.size);
}

/** Les blocs du document, réduits à leur type et à leur texte. */
function blocksOf(editor: Editor): string[] {
  const blocks: string[] = [];
  editor.state.doc.forEach((node) => {
    blocks.push(`${node.type.name === EMAIL_EDITOR_NODE.button ? 'bouton' : node.type.name} « ${node.textContent} »`);
  });
  return blocks;
}

function selectionOf(editor: Editor): { selected: number } | { block: number; offset: number } {
  const { selection } = editor.state;
  if (selection instanceof NodeSelection) {
    return { selected: selection.$from.index(0) };
  }
  return { block: selection.$from.index(0), offset: selection.$from.parentOffset };
}

describe('Feature: un bouton vidé reste en place, comme une ligne vide', () => {
  describe('Given: un paragraphe puis un bouton dont tout le texte est effacé', () => {
    function emptiedButton(): Editor {
      const editor = mount([paragraph('Avant'), button('OK')]);
      placeCursor(editor, 1, 'end');
      editor.commands.deleteRange({ from: editor.state.selection.from - 2, to: editor.state.selection.from });
      return editor;
    }

    it('Then: le bouton est toujours là, vide, avec son lien', () => {
      const editor = emptiedButton();

      expect(editor.getJSON().content).toEqual([paragraph('Avant'), button('')]);
    });

    describe('When: on fait un retour arrière de plus', () => {
      it('Then: le bouton est supprimé, et le curseur va à la fin du paragraphe au-dessus', () => {
        const editor = emptiedButton();

        press(editor, 'Backspace');

        expect(blocksOf(editor)).toEqual(['paragraph « Avant »']);
        expect(selectionOf(editor)).toEqual({ block: 0, offset: 5 });
      });
    });

    describe('When: on appuie sur Suppr devant un paragraphe', () => {
      it('Then: le bouton vide est supprimé, et le paragraphe reste un paragraphe', () => {
        const editor = mount([button(''), paragraph('Après')]);
        placeCursor(editor, 0, 'start');

        press(editor, 'Delete');

        expect(blocksOf(editor)).toEqual(['paragraph « Après »']);
        expect(selectionOf(editor)).toEqual({ block: 0, offset: 0 });
      });
    });
  });
});

describe('Feature: rien ne fusionne entre un bouton et son voisin', () => {
  describe('Given: le curseur au début d’un bouton qui a du texte, sous un paragraphe', () => {
    describe('When: on fait un retour arrière', () => {
      it('Then: rien ne change, le texte du bouton n’entre pas dans le paragraphe', () => {
        const editor = mount([paragraph('Avant'), button('OK')]);
        placeCursor(editor, 1, 'start');

        press(editor, 'Backspace');

        expect(editor.getJSON().content).toEqual([paragraph('Avant'), button('OK')]);
      });
    });
  });

  describe('Given: le curseur à la fin d’un bouton qui a du texte, sur un paragraphe', () => {
    describe('When: on appuie sur Suppr', () => {
      it('Then: rien ne change, le paragraphe n’entre pas dans le bouton', () => {
        const editor = mount([button('OK'), paragraph('Après')]);
        placeCursor(editor, 0, 'end');

        press(editor, 'Delete');

        expect(editor.getJSON().content).toEqual([button('OK'), paragraph('Après')]);
      });
    });
  });

  describe('Given: le curseur au début du paragraphe sous le bouton, un paragraphe avec une variable et un lien', () => {
    function buttonAbovePopulatedParagraph() {
      const editor = mount([
        button('OK'),
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Bonjour ' },
            { type: EMAIL_EDITOR_NODE.variable, attrs: { key: 'firstName' } },
            { type: 'text', text: ', voir ici', marks: [{ type: 'link', attrs: { href: 'https://example.com' } }] },
          ],
        },
      ]);
      const before = editor.getJSON().content?.[1];
      placeCursor(editor, 1, 'start');
      return { editor, before };
    }

    describe('When: on fait un retour arrière', () => {
      it('Then: le bouton est sélectionné en entier, et le paragraphe est intact', () => {
        const { editor, before } = buttonAbovePopulatedParagraph();

        press(editor, 'Backspace');

        expect(selectionOf(editor)).toEqual({ selected: 0 });
        expect(editor.getJSON().content?.[1]).toEqual(before);
      });
    });

    describe('When: on fait un second retour arrière', () => {
      it('Then: le bouton est supprimé, et le paragraphe garde sa variable et son lien', () => {
        const { editor, before } = buttonAbovePopulatedParagraph();

        press(editor, 'Backspace');
        press(editor, 'Backspace');

        expect(editor.getJSON().content).toEqual([before]);
      });
    });
  });

  describe('Given: le curseur à la fin du paragraphe au-dessus du bouton', () => {
    describe('When: on appuie sur Suppr', () => {
      it('Then: le bouton est sélectionné en entier, sans que son texte bouge', () => {
        const editor = mount([paragraph('Avant'), button('OK')]);
        placeCursor(editor, 0, 'end');

        press(editor, 'Delete');

        expect(selectionOf(editor)).toEqual({ selected: 1 });
        expect(editor.getJSON().content).toEqual([paragraph('Avant'), button('OK')]);
      });
    });
  });

  describe('Given: une ligne vide contre un bouton', () => {
    describe('When: on fait un retour arrière dans la ligne vide sous le bouton', () => {
      it('Then: la ligne est supprimée, et le curseur va à la fin du texte du bouton', () => {
        const editor = mount([button('OK'), paragraph('')]);
        placeCursor(editor, 1, 'start');

        press(editor, 'Backspace');

        expect(editor.getJSON().content).toEqual([button('OK')]);
        expect(selectionOf(editor)).toEqual({ block: 0, offset: 2 });
      });
    });

    describe('When: on fait un retour arrière au début du bouton, sous la ligne vide', () => {
      it('Then: la ligne est supprimée, et le bouton reste un bouton', () => {
        const editor = mount([paragraph(''), button('OK')]);
        placeCursor(editor, 1, 'start');

        press(editor, 'Backspace');

        expect(editor.getJSON().content).toEqual([button('OK')]);
        expect(selectionOf(editor)).toEqual({ block: 0, offset: 0 });
      });
    });

    describe('When: on appuie sur Suppr dans la ligne vide au-dessus du bouton', () => {
      it('Then: la ligne est supprimée, et le bouton reste un bouton', () => {
        const editor = mount([paragraph(''), button('OK')]);
        placeCursor(editor, 0, 'start');

        press(editor, 'Delete');

        expect(editor.getJSON().content).toEqual([button('OK')]);
      });
    });
  });
});

describe('Feature: Entrée dans un bouton ouvre un paragraphe en dessous', () => {
  describe.each([
    ['Entrée', false],
    ['Maj+Entrée', true],
  ])('Given: le curseur au milieu du texte du bouton', (keyName, shiftKey) => {
    describe(`When: on appuie sur ${keyName}`, () => {
      it('Then: le texte du bouton reste entier, et le curseur est dans un nouveau paragraphe sous le bouton', () => {
        const editor = mount([button('Se connecter'), paragraph('Après')]);
        placeCursor(editor, 0, 'start');
        editor.commands.setTextSelection(editor.state.selection.from + 3);

        press(editor, 'Enter', { shiftKey });

        expect(editor.getJSON().content).toEqual([button('Se connecter'), paragraph(''), paragraph('Après')]);
        expect(selectionOf(editor)).toEqual({ block: 1, offset: 0 });
      });
    });
  });
});

describe('Feature: le texte d’un bouton ne porte ni marque ni variable', () => {
  describe('Given: le curseur dans le bouton', () => {
    describe('When: on active le gras puis on tape', () => {
      it('Then: le texte tapé n’est pas en gras', () => {
        const editor = mount([button('OK')]);
        placeCursor(editor, 0, 'end');

        press(editor, 'b', { ctrlKey: true });
        editor.commands.insertContent('X');

        expect(editor.getJSON().content).toEqual([button('OKX')]);
      });
    });
  });

  describe('Given: tout le texte du bouton sélectionné', () => {
    describe('When: on colle un paragraphe en gras', () => {
      it('Then: le bouton reste un bouton, avec le texte collé sans le gras', () => {
        const editor = mount([paragraph('Avant'), button('Se connecter')]);
        placeCursor(editor, 1, 'start');
        editor.commands.setTextSelection({
          from: editor.state.selection.from,
          to: editor.state.selection.from + 'Se connecter'.length,
        });

        paste(editor, '<p><strong>Me <a href="https://example.com">connecter</a></strong></p>');

        expect(editor.getJSON().content).toEqual([paragraph('Avant'), button('Me connecter')]);
      });
    });
  });

  describe('Given: le curseur à la fin du texte du bouton', () => {
    describe('When: on colle deux paragraphes', () => {
      it('Then: ils entrent dans le bouton sur une ligne, et aucun bloc n’est ajouté', () => {
        const editor = mount([button('Découvrir '), paragraph('Après')]);
        placeCursor(editor, 0, 'end');

        paste(editor, '<p>les</p><p>nouveautés</p>');

        expect(editor.getJSON().content).toEqual([button('Découvrir les nouveautés'), paragraph('Après')]);
      });
    });
  });
});

describe('Feature: le bouton dont on a tapé le texte part avec ce texte', () => {
  describe('Given: un bouton dont le texte a été retapé', () => {
    describe('When: le document est enregistré', () => {
      it('Then: le bloc bouton porte le nouveau texte et le même lien', () => {
        const editor = mount([button('Se connecter')]);
        placeCursor(editor, 0, 'start');
        editor.commands.setTextSelection({ from: 1, to: 1 + 'Se connecter'.length });

        editor.commands.insertContent('Me connecter');

        expect(EmailContent.fromTiptapDocument(editor.getJSON()).blocks).toEqual([
          { type: 'button', label: 'Me connecter', href: HREF },
        ]);
      });
    });
  });
});
