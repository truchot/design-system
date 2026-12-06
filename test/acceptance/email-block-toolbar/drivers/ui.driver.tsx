import React from 'react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Editor, type JSONContent } from '@tiptap/core';
import { createEmailEditorExtensions } from '../../../../src/email-editor/emailEditorExtensions';
import { EmailEditorToolbar } from '../../../../src/email-editor/EmailEditorToolbar';
import type { EmailEditorFeatures } from '../../../../src/email-editor/emailEditorFeatures';
import type { EmailBlock, EmailBlockToolbarDriver, EmailKind } from '../block-toolbar.driver';

// Layer 3, on screen — the e-mail toolbar and a real editor, as the canvas
// mounts them, in jsdom.

globalThis.ResizeObserver ??= class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};

const TOOLBAR_LABEL = 'Mise en forme de la campagne';
const FEATURES: Record<EmailKind, EmailEditorFeatures> = {
  newsletter: { buttonTargets: 'https' },
  'newsletter-with-images': {
    buttonTargets: 'https',
    image: { upload: async () => ({ ok: true, url: 'https://example.com/image.png' }), maxBytes: 1_000_000, tooLargeMessage: 'Trop lourde.' },
  },
  'system-email-without-link': { buttonTargets: 'link-variables', variables: [{ key: 'learnerName', label: 'Nom de l’apprenant' }] },
};
/** Name of the button block in the stored e-mail content (`EMAIL_EDITOR_NODE.button` of the e-mail content model). */
const BUTTON_NODE = 'emailButton';
const MOVE_BUTTON = { up: 'Monter le bloc', down: 'Descendre le bloc' } as const;

function textOf(node: JSONContent): string {
  if (node.text !== undefined) return node.text;
  return (node.content ?? []).map(textOf).join('');
}

function paragraphOf(text: string): JSONContent {
  return { type: 'paragraph', content: text === '' ? undefined : [{ type: 'text', text }] };
}

function toNode(block: EmailBlock): JSONContent {
  switch (block.type) {
    case 'bullet-list':
    case 'numbered-list':
      return {
        type: block.type === 'bullet-list' ? 'bulletList' : 'orderedList',
        content: block.items.map((item) => ({ type: 'listItem', content: [paragraphOf(item)] })),
      };
    case 'button':
      return { ...paragraphOf(block.text), type: BUTTON_NODE, attrs: { href: 'https://example.com' } };
    case 'heading':
      return { ...paragraphOf(block.text), type: 'heading', attrs: { level: 2 } };
    default:
      return paragraphOf(block.text);
  }
}

function fromNode(node: JSONContent): EmailBlock {
  if (node.type === 'bulletList' || node.type === 'orderedList') {
    return { type: node.type === 'bulletList' ? 'bullet-list' : 'numbered-list', items: (node.content ?? []).map(textOf) };
  }
  const type = node.type === BUTTON_NODE ? 'button' : node.type === 'heading' ? 'heading' : 'paragraph';
  return { type, text: textOf(node) };
}

export class UiEmailBlockToolbarDriver implements EmailBlockToolbarDriver {
  private editor: Editor | null = null;

  async open(blocks: EmailBlock[], kind: EmailKind): Promise<void> {
    const features = FEATURES[kind];
    this.editor = new Editor({
      extensions: createEmailEditorExtensions(features),
      content: { type: 'doc', content: blocks.map(toNode) },
    });
    render(<EmailEditorToolbar editor={this.editor} features={features} label={TOOLBAR_LABEL} />);
  }

  private async openBlockSelector(): Promise<HTMLElement[]> {
    const trigger = within(await this.toolbar()).queryByRole('button', { name: /^Type de bloc/ });
    if (trigger === null) return [];
    await userEvent.click(trigger);
    return screen.findAllByRole('menuitem');
  }

  async blockTypes(): Promise<string[]> {
    const items = await this.openBlockSelector();
    const labels = items.map((item) => item.querySelector('[data-slot="menu-label"]')?.textContent ?? '');
    if (items.length > 0) await userEvent.keyboard('{Escape}');
    return labels;
  }

  async activeBlockType(): Promise<string | null> {
    const trigger = within(await this.toolbar()).queryByRole('button', { name: /^Type de bloc/ });
    return trigger?.getAttribute('aria-label')?.replace(/^Type de bloc : /, '') ?? null;
  }

  async toolbarTools(): Promise<string[]> {
    return within(await this.toolbar())
      .getAllByRole('button')
      .map((tool) => tool.getAttribute('aria-label') ?? tool.textContent ?? '');
  }

  async chooseBlockType(label: string): Promise<boolean> {
    const items = await this.openBlockSelector();
    const item = items.find((candidate) => candidate.querySelector('[data-slot="menu-label"]')?.textContent === label);
    if (item === undefined) {
      if (items.length > 0) await userEvent.keyboard('{Escape}');
      return false;
    }
    await userEvent.click(item);
    return true;
  }

  private async buttonForm(): Promise<HTMLElement | null> {
    try {
      return await screen.findByRole('dialog', {}, { timeout: 300 });
    } catch {
      return null;
    }
  }

  async buttonFormText(): Promise<string | null> {
    const form = await this.buttonForm();
    if (form === null) return null;
    const field = within(form).queryByLabelText('Texte du bouton');
    return field instanceof HTMLInputElement ? field.value : null;
  }

  async confirmButtonForm(href: string): Promise<boolean> {
    const form = await this.buttonForm();
    if (form === null) return false;
    const link = within(form).getByLabelText('Lien');
    await userEvent.clear(link);
    await userEvent.type(link, href);
    await userEvent.click(within(form).getByRole('button', { name: /Créer le bouton|Enregistrer/ }));
    return true;
  }

  async cancelButtonForm(): Promise<boolean> {
    const form = await this.buttonForm();
    if (form === null) return false;
    await userEvent.click(within(form).getByRole('button', { name: 'Annuler' }));
    return true;
  }

  async buttonLink(text: string): Promise<string | null> {
    const node = (this.current().getJSON().content ?? []).find(
      (candidate) => candidate.type === BUTTON_NODE && textOf(candidate) === text
    );
    const href: unknown = node?.attrs?.href;
    return typeof href === 'string' ? href : null;
  }

  private current(): Editor {
    if (this.editor === null) throw new Error('editor not opened');
    return this.editor;
  }

  private toolbar(): Promise<HTMLElement> {
    return screen.findByRole('toolbar', { name: TOOLBAR_LABEL });
  }

  async writeIn(text: string): Promise<boolean> {
    const editor = this.current();
    let end: number | null = null;
    editor.state.doc.descendants((node, position) => {
      if (end === null && node.isTextblock && node.textContent === text) end = position + node.nodeSize - 1;
    });
    if (end === null) return false;
    const caret = end;
    act(() => {
      editor.commands.setTextSelection(caret);
    });
    return true;
  }

  async toolbarSegments(): Promise<string[]> {
    return within(await this.toolbar())
      .getAllByRole('group')
      .map((group) => group.getAttribute('aria-label') ?? '');
  }

  private async moveButton(direction: 'up' | 'down'): Promise<HTMLElement> {
    return within(await this.toolbar()).getByRole('button', { name: MOVE_BUTTON[direction] });
  }

  async canMove(direction: 'up' | 'down'): Promise<boolean> {
    return !(await this.moveButton(direction)).hasAttribute('disabled');
  }

  async move(direction: 'up' | 'down'): Promise<void> {
    await userEvent.click(await this.moveButton(direction));
  }

  async chooseInBlockMenu(label: string): Promise<void> {
    await userEvent.click(within(await this.toolbar()).getByRole('button', { name: 'Options du bloc' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: new RegExp(`^${label}`) }));
  }

  async moreFormattingTools(): Promise<string[]> {
    await userEvent.click(within(await this.toolbar()).getByRole('button', { name: 'Plus de mise en forme' }));
    const items = await screen.findAllByRole('menuitemcheckbox');
    const labels = items.map((item) => item.querySelector('[data-slot="menu-label"]')?.textContent ?? '');
    await userEvent.keyboard('{Escape}');
    return labels;
  }

  async blocks(): Promise<EmailBlock[]> {
    return (this.current().getJSON().content ?? []).map(fromNode);
  }

  async close(): Promise<void> {
    cleanup();
    this.editor?.destroy();
    this.editor = null;
  }
}
