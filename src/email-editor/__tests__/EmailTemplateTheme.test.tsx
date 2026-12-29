import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { EmailTiptapDocument } from '../content';
import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';
import { EmailEditorCanvas } from '../EmailEditorCanvas';
import type { EmailTemplateTheme } from '../emailTemplateTheme';
import { EmailTemplateThemeProvider } from '../EmailTemplateThemeProvider';

/**
 * Feature: une plateforme déclare son thème d'e-mail
 *   En tant qu'application qui utilise l'éditeur d'e-mails
 *   Je veux déclarer mon thème une fois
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
});
