import { act, cleanup, render, screen } from '@testing-library/react';
import type { Editor } from '@tiptap/core';
import { afterEach, describe, expect, it } from 'vitest';

import type { EmailTiptapDocument } from '../content';
import { EMAIL_BLOCK_SKIN_ATTRIBUTE, EMAIL_BLOCK_SKIN_SAMPLES, EMAIL_BLOCK_SKIN_TOKEN as TOKEN } from '../content';
import { EmailComposer } from '../EmailComposer';
import { createEmailEditorExtensions } from '../emailEditorExtensions';

/**
 * Feature: l'éditeur prend l'allure des blocs dans le vrai gabarit
 *   En tant que SaaS qui envoie des e-mails à sa marque
 *   Je veux ne décrire mes blocs que dans mon gabarit d'envoi
 *   Afin que la rédaction ait la même allure sans réglage de plus
 */
const t = (text: string) => ({ type: 'text', text });
const CONTENT: EmailTiptapDocument = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 2 }, content: [t('Titre')] },
    { type: 'paragraph', content: [t('Bonjour')] },
    { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [t('Un')] }] }] },
    { type: 'emailButton', attrs: { href: 'https://example.com/a' }, content: [t('Ouvrir')] },
  ],
};

/** Un gabarit exigeant : texte à marges, bouton en tableau avec flèche et phrase de secours. */
const SKINS: Record<string, string> = {
  heading: `<table class="pad"><tbody><tr><td><h2 style="font-size: 30px">${TOKEN.text}</h2></td></tr></tbody></table>`,
  paragraph: `<table class="pad"><tbody><tr><td><p style="font-size: 17px">${TOKEN.text}</p></td></tr></tbody></table>`,
  list: `<table class="pad"><tbody><tr><td><ul><li style="margin: 3px">${TOKEN.text}</li></ul></td></tr></tbody></table>`,
  button: `<table class="full"><tbody><tr><td><a class="cta" href="${TOKEN.href}"><b>${TOKEN.text}</b><i>→</i></a></td></tr><tr><td class="secours">Copie ce lien : <a href="${TOKEN.href}">${TOKEN.href}</a></td></tr></tbody></table>`,
};
const TEMPLATE = `<main id="zone">${Object.entries(SKINS)
  .map(([block, html]) => `<template ${EMAIL_BLOCK_SKIN_ATTRIBUTE}="${block}">${html}</template>`)
  .join('')}</main>`;

function mount(html: string) {
  let editor: Editor | null = null;
  const { container } = render(
    <EmailComposer
      previewUrl="about:blank"
      // Aucun thème passé : l'habillage vient du gabarit seul.
      extensions={createEmailEditorExtensions({ buttonTargets: 'https' })}
      content={CONTENT}
      onUpdate={() => {}}
      onEditorChange={(instance) => {
        editor = instance;
      }}
      onBlockRect={() => {}}
      reloadToken={0}
    />,
  );
  const frame = container.querySelector('iframe')!;
  const frameDocument = frame.contentDocument!;
  frameDocument.body.innerHTML = html;
  act(() => {
    frame.dispatchEvent(new Event('load'));
  });
  return { frameDocument, editor: editor as Editor | null };
}

describe("Feature: l'éditeur prend l'allure des blocs dans le vrai gabarit", () => {
  afterEach(cleanup);

  it('Given: un gabarit et ses exemplaires, When: l’éditeur s’ouvre, Then: il écrit à leur place, chaque texte dans son habillage', () => {
    const { frameDocument } = mount(TEMPLATE);
    const zone = frameDocument.querySelector('#zone')!;
    expect(zone.querySelector('.ProseMirror')).not.toBeNull();
    expect(zone.querySelector('.pad h2')?.textContent).toBe('Titre');
    expect(zone.querySelector<HTMLElement>('.pad p')?.style.fontSize).toBe('17px');
    expect(zone.querySelector('.pad ul > li > p')?.textContent).toBe('Un');
    expect(zone.querySelector('.cta b')?.textContent).toBe('Ouvrir');
    expect(zone.textContent).not.toContain(TOKEN.text);
  });

  it('Given: un bouton à flèche et phrase de secours, When: on change sa cible, Then: la phrase la suit et reste hors de la saisie', () => {
    const { frameDocument, editor } = mount(TEMPLATE);
    act(() => {
      const { doc } = editor!.state;
      editor!.commands.setTextSelection(doc.content.size - 2);
      editor!.commands.updateAttributes('emailButton', { href: 'https://example.com/b' });
    });
    const secours = frameDocument.querySelector('.secours')!;
    expect(secours.querySelector('a')?.textContent).toBe('https://example.com/b');
    expect(secours.closest('[contenteditable]')?.getAttribute('contenteditable')).toBe('false');
    expect(frameDocument.querySelector('.cta i')?.getAttribute('contenteditable')).toBe('false');
  });

  it('Given: un gabarit habillé, When: on écrit, Then: le contenu enregistré ne porte que le texte', () => {
    const { editor } = mount(TEMPLATE);
    act(() => {
      editor!.commands.insertContentAt(editor!.state.doc.content.size - 1, ' ici');
    });
    expect(editor!.getJSON().content?.at(-1)).toEqual({
      type: 'emailButton',
      attrs: { href: 'https://example.com/a' },
      content: [t('Ouvrir ici')],
    });
  });

  it("Given: un gabarit qui ne dit pas où écrire, When: il est chargé, Then: l'écran le dit", () => {
    mount('<p>Un document quelconque</p>');
    expect(screen.getByRole('alert').textContent).toContain('ne dit pas où écrire');
  });

  it('Given: le jeu d’exemplaires, When: un gabarit les rend, Then: chaque sorte de bloc y est', () => {
    expect(EMAIL_BLOCK_SKIN_SAMPLES.map((block) => (block.type === 'list' ? `list:${block.ordered}` : block.type))).toEqual([
      'heading', 'paragraph', 'list:false', 'list:true', 'button', 'image',
    ]);
  });
});
