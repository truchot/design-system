import { Extension } from '@tiptap/core';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { Plugin } from '@tiptap/pm/state';
import type { EditorView, NodeView, NodeViewConstructor } from '@tiptap/pm/view';

import { EMAIL_BLOCK_SKIN_ATTRIBUTE, EMAIL_BLOCK_SKIN_TOKEN as TOKEN } from '../content/emailBlockSkins';
import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';

/** Nom du nœud de l'éditeur → son exemplaire, rendu par le gabarit d'envoi. */
export type EmailBlockSkins = ReadonlyMap<string, HTMLElement>;

export interface EmailBlockSkinsFound {
  /** L'élément du gabarit qui porte les exemplaires : c'est là que va la rédaction. */
  zone: HTMLElement;
  skins: EmailBlockSkins;
}

const NODE_OF_TAG: Readonly<Record<string, string>> = { UL: 'bulletList', OL: 'orderedList' };
const NODE_OF_BLOCK: Readonly<Record<string, string>> = {
  heading: 'heading',
  paragraph: 'paragraph',
  button: EMAIL_EDITOR_NODE.button,
  image: EMAIL_EDITOR_NODE.image,
};

/** L'élément qui porte directement le repère de texte. */
function textHolder(root: HTMLElement): HTMLElement | null {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (walker.currentNode.nodeValue?.trim() === TOKEN.text) {
      return walker.currentNode.parentElement;
    }
  }
  return null;
}

/** Les exemplaires du document d'aperçu, ou `null` si le gabarit n'en porte pas. */
export function readEmailBlockSkins(frameDocument: Document): EmailBlockSkinsFound | null {
  const templates = frameDocument.querySelectorAll<HTMLTemplateElement>(`template[${EMAIL_BLOCK_SKIN_ATTRIBUTE}]`);
  const zone = templates[0]?.parentElement;
  if (!zone) {
    return null;
  }

  const skins = new Map<string, HTMLElement>();
  for (const template of templates) {
    // Importé dans la page, qui pilote l'éditeur : ses nœuds sont ainsi de la
    // même fenêtre que ceux que crée TipTap.
    const root = document.createElement('div');
    root.append(document.importNode(template.content, true));
    const skin = root.childElementCount === 1 ? (root.firstElementChild as HTMLElement) : root;
    const block = template.getAttribute(EMAIL_BLOCK_SKIN_ATTRIBUTE) ?? '';
    const list = block === 'list' ? textHolder(root)?.closest('ul, ol') : null;
    const name = list ? NODE_OF_TAG[list.tagName] : NODE_OF_BLOCK[block];
    if (name !== undefined) {
      skins.set(name, skin);
    }
  }
  return { zone, skins };
}

/** Remplace un repère dans les attributs et les textes de l'exemplaire. */
function fill(root: HTMLElement, token: string, value: string): void {
  for (const element of [root, ...root.querySelectorAll('*')]) {
    for (const attribute of [...element.attributes]) {
      if (attribute.value.includes(token)) {
        element.setAttribute(attribute.name, attribute.value.replaceAll(token, value));
      }
    }
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeValue?.includes(token)) {
      node.nodeValue = node.nodeValue.replaceAll(token, value);
    }
  }
}

/**
 * L'ancre du bouton devient un `span` : à la fin d'un lien, Chrome pose le texte
 * tapé après l'ancre, hors du bouton (voir `EmailButton`).
 */
function unlinkButton(root: HTMLElement, label: HTMLElement): HTMLElement {
  const anchor = label.closest('a');
  if (!anchor) {
    return root;
  }
  const span = document.createElement('span');
  for (const { name, value } of anchor.attributes) {
    if (name !== 'href' && name !== 'target') {
      span.setAttribute(name, value);
    }
  }
  span.setAttribute('data-email-button', '');
  span.append(...anchor.childNodes);
  anchor.replaceWith(span);
  return root === anchor ? span : root;
}

/** Tout ce qui entoure le texte (flèche, phrase de secours) se voit, sans se modifier. */
function lockAround(root: HTMLElement, content: HTMLElement): void {
  for (let element = content; element !== root && element.parentElement; element = element.parentElement) {
    for (const sibling of element.parentElement.children) {
      if (sibling !== element) {
        sibling.setAttribute('contenteditable', 'false');
      }
    }
  }
}

function skinnedView(dom: HTMLElement, contentDOM: HTMLElement | undefined, initial: ProseMirrorNode): NodeView {
  let current = initial;
  return {
    dom,
    contentDOM,
    // Une autre cible ou une autre image : le bloc est redessiné.
    update: (node) => {
      const same = node.hasMarkup(current.type, current.attrs);
      if (same) current = node;
      return same;
    },
    ignoreMutation: (mutation) => mutation.type !== 'selection' && !contentDOM?.contains(mutation.target),
  };
}

function textBlockView(skin: HTMLElement, node: ProseMirrorNode): NodeView {
  let dom = skin.cloneNode(true) as HTMLElement;
  let content = textHolder(dom);
  if (!content) {
    throw new Error(`Le gabarit d'e-mail rend « ${node.type.name} » sans son texte.`);
  }

  if (node.type.name === EMAIL_EDITOR_NODE.button) {
    const labelIsAnchor = content.tagName === 'A';
    dom = unlinkButton(dom, content);
    content = labelIsAnchor ? (textHolder(dom) ?? dom) : content;
    fill(dom, TOKEN.href, typeof node.attrs.href === 'string' ? node.attrs.href : '');
  }

  content.replaceChildren();
  content.setAttribute('data-email-block-text', '');
  lockAround(dom, content);
  return skinnedView(dom, content, node);
}

function listView(skin: HTMLElement, node: ProseMirrorNode): NodeView {
  const dom = skin.cloneNode(true) as HTMLElement;
  const list = textHolder(dom)?.closest<HTMLElement>('ul, ol') ?? dom;
  list.replaceChildren();
  return skinnedView(dom, list, node);
}

function imageView(skin: HTMLElement, node: ProseMirrorNode): NodeView {
  const dom = skin.cloneNode(true) as HTMLElement;
  fill(dom, TOKEN.src, String(node.attrs.src ?? ''));
  fill(dom, TOKEN.alt, String(node.attrs.alt ?? ''));
  return skinnedView(dom, undefined, node);
}

/** Dans une liste, l'élément porte déjà le texte : son paragraphe reste nu. */
function isInList(view: EditorView, getPos: () => number | undefined): boolean {
  const position = getPos();
  return position !== undefined && view.state.doc.resolve(position).parent.type.name === 'listItem';
}

function skinViews(skins: EmailBlockSkins): Record<string, NodeViewConstructor> {
  const views: Record<string, NodeViewConstructor> = {};
  for (const [name, skin] of skins) {
    if (name === EMAIL_EDITOR_NODE.image) {
      views[name] = (node) => imageView(skin, node);
    } else if (name === 'bulletList' || name === 'orderedList') {
      views[name] = (node) => listView(skin, node);
    } else {
      views[name] = (node, view, getPos) => {
        if (name === 'paragraph' && isInList(view, getPos)) {
          const bare = document.createElement('p');
          return skinnedView(bare, bare, node);
        }
        return textBlockView(skin, node);
      };
    }
  }

  const list = skins.get('bulletList') ?? skins.get('orderedList');
  const item = list ? textHolder(list)?.closest('li') : null;
  if (item) {
    views.listItem = (node) => {
      const dom = item.cloneNode(false) as HTMLElement;
      return skinnedView(dom, dom, node);
    };
  }
  return views;
}

/** Donne aux blocs rédigés l'habillage du gabarit d'envoi. Le contenu enregistré ne change pas. */
export const EmailBlockSkinsExtension = Extension.create<{ skins: EmailBlockSkins }>({
  name: 'emailBlockSkins',

  addOptions() {
    return { skins: new Map() };
  },

  addProseMirrorPlugins() {
    return [new Plugin({ props: { nodeViews: skinViews(this.options.skins) } })];
  },
});
