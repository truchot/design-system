import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Editor } from '@tiptap/core';
import { DocumentEditor, type EditorCalculations, type TiptapDocument, type TiptapNode } from '../../../../src/document-editor';
import type { DocumentEditorDriver, DocumentSetup } from '../document-editor.driver';

// Layer 4 — the document editor rendered in jsdom, driven like its user does:
// by the caret, the toolbar and the « Variables » menu.

function hasEditor(element: Element | null): element is HTMLElement & { editor: Editor } {
  return element instanceof HTMLElement && 'editor' in element;
}

function textOf(node: TiptapNode): string {
  return (node.text ?? '') + (node.content ?? []).map(textOf).join('');
}

export class UiDocumentEditorDriver implements DocumentEditorDriver {
  private stored: TiptapDocument | null = null;

  async open(setup: DocumentSetup): Promise<void> {
    const page: TiptapNode[] = [
      ...(setup.withImageBlockOf ? [{ type: 'image', attrs: { variable: setup.withImageBlockOf, src: null, width: null } }] : []),
      ...(setup.withLegacyLogoBlock ? [{ type: 'organizationLogo' }] : []),
      ...setup.paragraphs.map((text) => (text === '' ? { type: 'paragraph' } : { type: 'paragraph', content: [{ type: 'text', text }] })),
      { type: 'pageFooter', content: [{ type: 'paragraph' }] },
    ];
    const calculations: EditorCalculations | undefined = setup.formulas && {
      saved: [],
      catalog: {
        variables: setup.formulas.data.map(({ key, label }) => ({ key, label, numeric: true, quantity: 'count' })),
        exampleValues: Object.fromEntries(setup.formulas.data.map(({ key, example }) => [key, example])),
      },
      save: async () => ({ ok: false, message: 'non enregistré' }),
      update: async () => ({ ok: false, message: 'non enregistré' }),
    };

    render(
      <DocumentEditor
        content={{ type: 'doc', content: [{ type: 'page', content: page }] }}
        onUpdate={(document) => {
          this.stored = document;
        }}
        variables={[...(setup.variables ?? []), ...(setup.imageVariables ?? []).map((variable) => ({ ...variable, kind: 'image' as const }))]}
        imageValues={setup.imageValues}
        logoVariable={setup.logoVariable}
        calculations={calculations}
        placeholder={setup.placeholder}
      />,
    );
    await waitFor(() => {
      if (!document.querySelector('.ProseMirror')) throw new Error('editor not mounted');
    });
  }

  private surface(): HTMLElement {
    const element = document.querySelector<HTMLElement>('.ProseMirror');
    if (!element) throw new Error('editor not mounted');
    return element;
  }

  async shownImage(): Promise<string | null> {
    return this.surface().querySelector('[data-type="image"] img')?.getAttribute('src') ?? null;
  }

  async shownImageName(): Promise<string | null> {
    return this.surface().querySelector('[data-type="image"] img')?.getAttribute('alt') ?? null;
  }

  async imageExample(): Promise<string | null> {
    return this.surface().querySelector('.image-block-example')?.textContent ?? null;
  }

  async imageHint(): Promise<string | null> {
    return this.surface().querySelector('.image-block-example')?.getAttribute('title') ?? null;
  }

  async blockTypes(): Promise<string[]> {
    // Le menu des types de bloc sert un paragraphe : l'auteur y pose le curseur.
    const surface = this.surface();
    if (!hasEditor(surface)) throw new Error('editor not mounted');
    const editor = surface.editor;
    await act(async () => {
      let inPage: number | null = null;
      editor.state.doc.descendants((node, position, parent) => {
        if (inPage === null && node.type.name === 'paragraph' && parent?.type.name === 'page') inPage = position + 1;
      });
      editor.commands.setTextSelection(inPage ?? 1);
    });
    const toolbar = await screen.findByRole('toolbar', { name: 'Mise en forme du modèle' });
    await userEvent.click(within(toolbar).getByRole('button', { name: /^Type de bloc/ }));
    const labels = (await screen.findAllByRole('menuitem')).map((item) => (item.textContent ?? '').trim());
    await userEvent.keyboard('{Escape}');
    return labels;
  }

  async pills(): Promise<string[]> {
    return Array.from(this.surface().querySelectorAll('[data-template-variable]'), (pill) => pill.textContent ?? '');
  }

  async enter(): Promise<void> {
    await act(async () => {
      fireEvent.focus(this.surface());
    });
    await screen.findByRole('toolbar', { name: 'Mise en forme du modèle' });
  }

  async variablesMenu(): Promise<string[]> {
    const menu = await this.openVariablesMenu();
    // Chaque option affiche aussi sa clé {{key}} : seul le libellé compte ici.
    const labels = within(menu)
      .getAllByRole('option')
      .map((option) => (option.textContent ?? '').replace(/\{\{[^}]*\}\}/g, '').trim());
    await userEvent.keyboard('{Escape}');
    return labels;
  }

  async chooseInVariablesMenu(label: string): Promise<void> {
    const menu = await this.openVariablesMenu();
    await userEvent.click(within(menu).getByRole('option', { name: new RegExp(label) }));
  }

  private async openVariablesMenu(): Promise<HTMLElement> {
    await userEvent.click(screen.getByRole('button', { name: /^Variables/ }));
    return screen.findByRole('dialog', { name: 'Variables' });
  }

  async formulaData(): Promise<{ label: string; value: string }[]> {
    const composer = await screen.findByRole('dialog', { name: 'Nouvelle formule' });
    // Au bureau, les données se proposent dès qu'on tape leur nom.
    const field = composer.querySelector('[aria-label="Formule"]');
    if (!hasEditor(field)) throw new Error('formula field not mounted');
    await act(async () => {
      field.editor.chain().focus('end').insertContent('Nombre').run();
    });
    const list = await within(composer).findByRole('listbox', { name: 'Données' });
    return within(list)
      .getAllByRole('option')
      .map((option) => ({
        label: option.querySelector('[data-label]')?.textContent ?? '',
        value: option.querySelector('[data-value]')?.textContent ?? '',
      }));
  }

  async storedText(): Promise<string | null> {
    return this.stored ? this.stored.content.map(textOf).join(' ').replace(/\s+/g, ' ').trim() : null;
  }

  async emptyPageText(): Promise<string | null> {
    // TipTap n'affiche l'indication que sur le paragraphe où se trouve le curseur :
    // l'auteur le pose dans la page, comme d'un clic.
    const surface = this.surface();
    if (!hasEditor(surface)) throw new Error('editor not mounted');
    const editor = surface.editor;
    await act(async () => {
      let inPage: number | null = null;
      editor.state.doc.descendants((node, position, parent) => {
        if (inPage === null && node.type.name === 'paragraph' && parent?.type.name === 'page') inPage = position + 1;
      });
      editor.chain().focus().setTextSelection(inPage ?? 1).run();
    });
    return this.surface().querySelector('[data-type="page"] > p.is-empty')?.getAttribute('data-placeholder') ?? null;
  }

  async close(): Promise<void> {
    cleanup();
  }
}
