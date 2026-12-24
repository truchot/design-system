import { act, cleanup, render } from '@testing-library/react';
import { Editor } from '@tiptap/core';
import { afterEach, describe, expect, it } from 'vitest';

import type { EmailTiptapDocument } from '../content';
import { emailTemplateTypography as typographyWithoutReact } from '../content';
import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';
import { composerStyles } from '../EmailComposer';
import { EmailEditorCanvas } from '../EmailEditorCanvas';
import { createEmailEditorExtensions } from '../emailEditorExtensions';
import type { EmailTemplateTheme } from '../emailTemplateTheme';
import { EmailTemplateThemeProvider } from '../EmailTemplateThemeProvider';

/**
 * Feature: une plateforme déclare son thème d'e-mail
 *   En tant qu'application qui utilise l'éditeur d'e-mails
 *   Je veux déclarer mon thème une fois, forme du bouton et typographie comprises
 *   Afin que la rédaction ait l'allure des e-mails que j'envoie
 */
const CONTENT: EmailTiptapDocument = {
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'Bonjour' }] },
    { type: EMAIL_EDITOR_NODE.button, attrs: { href: 'https://example.com' }, content: [{ type: 'text', text: 'Ouvrir' }] },
  ],
};

const ACME: EmailTemplateTheme = {
  classPrefix: 'acme',
  accentColor: '#4338CA',
  variableBackground: '#E0E7FF',
  buttonBackground: '#F0B332',
  buttonColor: '#000000',
  buttonAlign: 'left',
  buttonStyle: { 'border-radius': '0', border: '2px solid #000000' },
  typography: { heading: { fontSize: '32px', fontFamily: 'Georgia, serif', fontWeight: '400' } },
};
const OTHER: EmailTemplateTheme = { ...ACME, classPrefix: 'other', buttonBackground: '#111111' };

/** Le gabarit des deux plateformes, chacun avec sa carte. */
function mountEditor(editor: React.ReactNode): Document {
  const { container } = render(editor);
  const frame = container.querySelector('iframe');
  const frameDocument = frame?.contentDocument;
  if (!frame || !frameDocument) throw new Error("L'éditeur n'a pas d'iframe");
  frameDocument.body.innerHTML = ['email', 'acme', 'other']
    .map((prefix) => `<table class="${prefix}-card"><tbody><tr><td></td></tr></tbody></table>`)
    .join('');
  act(() => {
    frame.dispatchEvent(new Event('load'));
  });
  return frameDocument;
}

function canvas(theme?: EmailTemplateTheme) {
  return (
    <EmailEditorCanvas
      previewUrl="about:blank"
      content={CONTENT}
      onUpdate={() => {}}
      reloadToken={0}
      features={{ buttonTargets: 'https' }}
      toolbarLabel="Mise en forme"
      theme={theme}
    />
  );
}

/** Le préfixe de la carte où l'éditeur s'est monté, et la couleur de son bouton. */
function mountedIn(frameDocument: Document) {
  const surface = frameDocument.querySelector('.ProseMirror');
  return {
    card: surface?.closest('table')?.className,
    button: surface?.querySelector<HTMLElement>('[data-email-button]')?.className,
  };
}

describe("Feature: une plateforme déclare son thème d'e-mail", () => {
  afterEach(cleanup);

  it("Given: un provider, When: un éditeur est rendu dessous sans thème, Then: il écrit dans le gabarit de la plateforme", () => {
    const frameDocument = mountEditor(<EmailTemplateThemeProvider theme={ACME}>{canvas()}</EmailTemplateThemeProvider>);
    expect(mountedIn(frameDocument)).toEqual({ card: 'acme-card', button: 'acme-button' });
  });

  it('Given: un provider, When: un éditeur reçoit son propre thème, Then: le sien passe avant', () => {
    const frameDocument = mountEditor(
      <EmailTemplateThemeProvider theme={ACME}>{canvas(OTHER)}</EmailTemplateThemeProvider>,
    );
    expect(mountedIn(frameDocument)).toEqual({ card: 'other-card', button: 'other-button' });
  });

  it("Given: aucun provider ni thème, When: un éditeur est rendu, Then: il garde le gabarit par défaut", () => {
    expect(mountedIn(mountEditor(canvas()))).toEqual({ card: 'email-card', button: 'email-button' });
  });

  it('Given: un thème qui dessine le bouton, When: le bouton est rendu, Then: sa forme et sa place sont celles du thème, le reste par défaut', () => {
    const editor = new Editor({ extensions: createEmailEditorExtensions({ buttonTargets: 'https' }, ACME), content: CONTENT });
    const button = editor.view.dom.querySelector<HTMLElement>('[data-email-button]');
    const block = button?.closest<HTMLElement>('[data-email-button-block]');
    expect(button?.style.borderRadius).toBe('0');
    expect(button?.style.border).toBe('2px solid rgb(0, 0, 0)');
    expect(button?.style.paddingLeft).toBe('16px');
    expect(block?.style.textAlign).toBe('left');
    editor.destroy();
  });

  it('Given: un thème qui change les titres, When: la feuille de rédaction est écrite, Then: les titres changent et les paragraphes restent', () => {
    const rule = (css: string, selector: string) => css.split('\n').find((line) => line.trim().startsWith(selector));
    const themed = composerStyles(ACME);
    expect(rule(themed, '.ProseMirror h1')).toContain('font-size: 32px; line-height: 1.3; font-family: Georgia, serif; font-weight: 400;');
    expect(rule(themed, '.ProseMirror p {')).toBe(rule(composerStyles(), '.ProseMirror p {'));
  });

  it("Given: le même thème, When: le gabarit d'envoi le lit sans React, Then: il obtient la typographie de l'éditeur", () => {
    expect(typographyWithoutReact(ACME).heading).toEqual({
      fontSize: '32px',
      lineHeight: '1.3',
      marginTop: '24px',
      marginBottom: '12px',
      fontFamily: 'Georgia, serif',
      fontWeight: '400',
    });
  });
});
