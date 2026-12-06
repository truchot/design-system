import '@testing-library/jest-dom/vitest';

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Editor } from '@tiptap/core';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { EmailContent, type EmailTiptapDocument } from '../content/EmailContent';
import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';

import { EmailComposer, type EmailBlockRect } from '../EmailComposer';
import { createEmailEditorExtensions } from '../emailEditorExtensions';

/**
 * Garde **reprise du panneau d'aperçu**, supprimé avec son bouton : le composeur
 * est désormais le seul endroit de l'écran de rédaction qui charge l'e-mail
 * rendu, et c'est donc lui qui porte la propriété.
 *
 * Un document `srcdoc` hérite de la politique de sécurité de la page parente, et
 * les `<style>` de l'e-mail — sans nonce — y seraient refusés **en production
 * seulement**, sans aucun signal en développement (défaut #216). L'`iframe` doit
 * donc charger une URL, ce qui en fait un document à part avec sa propre
 * politique, posée par le middleware.
 *
 * ⚠️ **Différence assumée avec l'aperçu supprimé** : celui-ci portait
 * `sandbox=""`, qui interdit tout script en plus de la politique. Le composeur
 * ne peut pas le porter — un `sandbox` vide place le document dans une origine
 * opaque, et la page parente ne pourrait plus atteindre son `contentDocument`
 * pour y monter l'éditeur. La protection repose donc ici sur la seule politique
 * de la route, `script-src 'none'` (`apps/web/src/middleware.ts`), qu'aucun
 * changement ne doit relâcher.
 */

const PREVIEW_URL = '/api/emailing/campagnes/11111111-1111-4111-8111-111111111111/apercu';
const EMPTY_DOCUMENT = EmailContent.empty().toTiptapDocument();

function composer() {
  return (
    <EmailComposer
      previewUrl={PREVIEW_URL}
      extensions={createEmailEditorExtensions({ buttonTargets: 'https' })}
      content={EMPTY_DOCUMENT}
      onUpdate={() => {}}
      onEditorChange={() => {}}
      onBlockRect={() => {}}
      reloadToken={0}
    />
  );
}

function renderComposer() {
  return render(composer());
}

describe('Feature: la rédaction charge le gabarit comme document séparé', () => {
  afterEach(() => {
    cleanup();
  });

  describe('Given: le composeur monté', () => {
    describe('When: il est rendu', () => {
      it("Then: l'iframe pointe sur la route d'aperçu donnée par l'usage", () => {
        renderComposer();

        expect(screen.getByTitle("Rédaction dans le gabarit de l'e-mail")).toHaveAttribute('src', PREVIEW_URL);
      });

      it("Then: l'iframe ne porte aucun attribut srcdoc", () => {
        renderComposer();

        const frame = screen.getByTitle("Rédaction dans le gabarit de l'e-mail");

        expect(frame.hasAttribute('srcdoc')).toBe(false);
      });
    });
  });
});

/** Écrit dans l'iframe le squelette du gabarit : la carte dont l'éditeur prend la cellule. */
function writeTemplate(frameDocument: Document): void {
  frameDocument.open();
  frameDocument.write(
    '<!doctype html><html><head></head><body><table class="email-card"><tbody><tr><td>Gabarit</td></tr></tbody></table></body></html>'
  );
  frameDocument.close();
}

/** Objets du document dont le prototype n'est pas celui d'un objet ordinaire. */
function nonPlainObjectsIn(value: unknown, path = 'document'): string[] {
  if (typeof value !== 'object' || value === null) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => nonPlainObjectsIn(item, `${path}[${index}]`));
  }

  const own = Object.getPrototypeOf(value) === Object.prototype ? [] : [path];
  return [...own, ...Object.entries(value).flatMap(([key, child]) => nonPlainObjectsIn(child, `${path}.${key}`))];
}

/**
 * Monte l'éditeur dans un gabarit chargé ; renvoie l'éditeur, ce qu'il a remis
 * au parent (document, dernière position de la barre) et le document de l'iframe.
 */
function mountEditor(content: EmailTiptapDocument) {
  const captured: { editor: Editor | null; document: unknown; blockRect: EmailBlockRect | null } = {
    editor: null,
    document: null,
    blockRect: null,
  };
  render(
    <EmailComposer
      previewUrl={PREVIEW_URL}
      extensions={createEmailEditorExtensions({ buttonTargets: 'https' })}
      content={content}
      onUpdate={(document) => {
        captured.document = document;
      }}
      onEditorChange={(instance) => {
        captured.editor = instance;
      }}
      onBlockRect={(rect) => {
        captured.blockRect = rect;
      }}
      reloadToken={0}
    />
  );
  const frame = screen.getByTitle("Rédaction dans le gabarit de l'e-mail");
  if (!(frame instanceof HTMLIFrameElement) || !frame.contentDocument) throw new Error("L'iframe n'a pas de document");
  const frameDocument = frame.contentDocument;
  writeTemplate(frameDocument);
  fireEvent.load(frame);
  const editor = captured.editor;
  if (editor === null) throw new Error("L'éditeur ne s'est pas monté");

  return { editor, captured, frameDocument };
}

describe('Feature: le document remis au parent part tel quel vers une action serveur', () => {
  it("Given: un bouton et un lien insérés, When: l'éditeur signale la modification, Then: le document n'a que des objets ordinaires", () => {
    // Given: the editor mounted in the template
    const { editor, captured } = mountEditor(EMPTY_DOCUMENT);

    // When: a button and a linked text are inserted — both carry `attrs`
    act(() => {
      editor
        .chain()
        .insertContent({
          type: EMAIL_EDITOR_NODE.button,
          attrs: { href: 'https://example.com' },
          content: [{ type: 'text', text: 'Découvrir' }],
        })
        .insertContent({ type: 'text', text: 'le détail', marks: [{ type: 'link', attrs: { href: 'https://example.com' } }] })
        .run();
    });

    // Then: no null-prototype object, which React would send as an unreadable
    // temporary reference — the button and the link would reach the server empty
    expect(captured.document).not.toBeNull();
    expect(nonPlainObjectsIn(captured.document)).toEqual([]);
  });
});

describe('Feature: cliquer un lien dans la rédaction ne quitte pas le gabarit', () => {
  it("Given: un texte lié dans le contenu, When: on le clique, Then: son lien n'est pas suivi", () => {
    // Given
    const withLink = EmailContent.fromBlocks([
      { type: 'paragraph', content: [{ text: 'Découvrir', href: 'https://example.com' }] },
    ]);
    if (withLink === null) throw new Error('Contenu de test invalide');
    const { frameDocument } = mountEditor(withLink.toTiptapDocument());
    const link = frameDocument.querySelector('.ProseMirror a[href]');
    const FrameMouseEvent = frameDocument.defaultView?.MouseEvent;
    if (link === null || FrameMouseEvent === undefined) throw new Error("Le lien n'est pas rendu");

    // When
    const click = new FrameMouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(click);

    // Then: the iframe would otherwise leave the template, taking the editor and the unsaved text with it
    expect(click.defaultPrevented).toBe(true);
  });
});

describe('Feature: la barre flottante reste sur un bouton sélectionné', () => {
  it("Given: un paragraphe puis un bouton, When: on sélectionne le bouton en entier, Then: la barre s'ancre au bouton", () => {
    // Given: the editor entered, the cursor in the paragraph
    const content = EmailContent.fromBlocks([
      { type: 'paragraph', content: [{ text: 'Bonjour' }] },
      { type: 'button', label: 'Découvrir', href: 'https://example.com' },
    ]);
    if (content === null) throw new Error('Contenu de test invalide');
    const { editor, captured, frameDocument } = mountEditor(content.toTiptapDocument());
    const buttonBlock = frameDocument.querySelector('[data-email-button-block]');
    if (buttonBlock === null) throw new Error("Le bouton n'est pas rendu");
    // jsdom ne calcule aucune mise en page : seul le bloc du bouton reçoit une
    // position, pour que la barre ne puisse pas s'ancrer ailleurs sans que ça se voie.
    vi.spyOn(buttonBlock, 'getBoundingClientRect').mockReturnValue(
      { top: 120, left: 40, width: 480, height: 56, right: 520, bottom: 176, x: 40, y: 120, toJSON: () => ({}) }
    );
    act(() => {
      fireEvent.focus(editor.view.dom);
    });

    // When: a click on a button selects the whole node, which sits at the root of the document
    act(() => {
      editor.commands.setNodeSelection(editor.state.doc.child(0).nodeSize);
    });

    // Then: the toolbar is anchored to the button, instead of disappearing
    expect(captured.blockRect).toEqual({ top: 120, left: 40, width: 480, height: 56 });
  });
});

describe("Feature: l'éditeur se monte même quand le gabarit a chargé avant l'hydratation", () => {
  it("Given: le HTML serveur et un gabarit déjà chargé dans l'iframe, When: la page s'hydrate, Then: l'éditeur est monté dans la carte", async () => {
    // Given: the server HTML, and an iframe whose template finished loading
    // before React could listen to its `load` event
    const container = document.createElement('div');
    container.innerHTML = renderToString(composer());
    document.body.appendChild(container);
    const frame = container.querySelector('iframe');
    const frameDocument = frame?.contentDocument;
    if (!frameDocument) throw new Error("L'iframe n'a pas de document");
    writeTemplate(frameDocument);

    // When
    const root = await act(async () => hydrateRoot(container, composer()));

    try {
      // Then: the editor replaced the card cell, without waiting for a `load` that already happened
      expect(frameDocument.querySelector('.email-card td .ProseMirror')).not.toBeNull();
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });
});

describe("Feature: l'éditeur suit le gabarit d'envoi de l'application", () => {
  it("Given: un gabarit dont les classes portent le préfixe « acme », When: il se charge, Then: l'éditeur se monte dans sa carte et pose ses classes et ses couleurs", () => {
    // Given
    const theme = {
      classPrefix: 'acme',
      accentColor: '#112233',
      variableBackground: '#eeeeee',
      buttonBackground: '#4338ca',
      buttonColor: '#fffffe',
    };
    const captured: { editor: Editor | null } = { editor: null };
    render(
      <EmailComposer
        previewUrl={PREVIEW_URL}
        extensions={createEmailEditorExtensions({ buttonTargets: 'https' }, theme)}
        content={{
          type: 'doc',
          content: [{ type: 'emailButton', attrs: { href: 'https://example.com' }, content: [{ type: 'text', text: 'Voir' }] }],
        }}
        onUpdate={() => {}}
        onEditorChange={(instance) => {
          captured.editor = instance;
        }}
        onBlockRect={() => {}}
        reloadToken={0}
        theme={theme}
      />
    );
    const frame = screen.getByTitle("Rédaction dans le gabarit de l'e-mail");
    if (!(frame instanceof HTMLIFrameElement) || !frame.contentDocument) throw new Error("L'iframe n'a pas de document");
    const frameDocument = frame.contentDocument;

    // When
    frameDocument.open();
    frameDocument.write(
      '<!doctype html><html><head></head><body><table class="acme-card"><tbody><tr><td>Gabarit</td></tr></tbody></table></body></html>'
    );
    frameDocument.close();
    fireEvent.load(frame);

    // Then
    expect(frameDocument.querySelector('.acme-card td .ProseMirror')).not.toBeNull();
    expect(frameDocument.querySelector('[data-email-button]')?.classList.contains('acme-button')).toBe(true);
    expect(frameDocument.head.textContent).toContain('.ProseMirror a, .ProseMirror .acme-link { color: #112233;');
    const button = frameDocument.querySelector<HTMLElement>('[data-email-button]');
    expect(button?.style.backgroundColor).toBe('rgb(67, 56, 202)');
    expect(button?.style.color).toBe('rgb(255, 255, 254)');
    captured.editor?.destroy();
  });
});
