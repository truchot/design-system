import type { TiptapDocument, TiptapNode } from './model/TemplateContent';
import { templateVariablePattern } from './model/TemplateVariable';
import { TEMPLATE_VARIABLE_NODE } from './extensions/TemplateVariableNode';

/** Blocs dont le contenu n'admet que du texte : leurs `{{clé}}` restent du texte. */
const TEXT_ONLY_BLOCKS = new Set(['codeBlock']);

function splitText(node: TiptapNode): TiptapNode[] {
  const text = node.text ?? '';
  const parts: TiptapNode[] = [];
  let last = 0;
  const marks = node.marks === undefined ? {} : { marks: node.marks };

  for (const match of text.matchAll(templateVariablePattern())) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ ...node, text: text.slice(last, start) });
    parts.push({ type: TEMPLATE_VARIABLE_NODE, attrs: { key: match[1] }, ...marks });
    last = start + match[0].length;
  }
  if (last === 0) return [node];
  if (last < text.length) parts.push({ ...node, text: text.slice(last) });
  return parts;
}

function toEditorNode(node: TiptapNode): TiptapNode {
  if (node.content === undefined || TEXT_ONLY_BLOCKS.has(node.type)) return node;
  return {
    ...node,
    content: node.content.flatMap((child) => (child.type === 'text' ? splitText(child) : [toEditorNode(child)])),
  };
}

/** Le document tel que l'éditeur l'affiche : chaque `{{clé}}` devient une pastille. */
export function toEditorDocument(document: TiptapDocument): TiptapDocument {
  return { ...document, content: document.content.map(toEditorNode) };
}

function sameMarks(a: TiptapNode, b: TiptapNode): boolean {
  return JSON.stringify(a.marks ?? []) === JSON.stringify(b.marks ?? []);
}

function toStoredNode(node: TiptapNode): TiptapNode {
  if (node.content === undefined) return node;

  const content: TiptapNode[] = [];
  for (const child of node.content) {
    const stored: TiptapNode =
      child.type === TEMPLATE_VARIABLE_NODE
        ? {
            type: 'text',
            text: `{{${typeof child.attrs?.key === 'string' ? child.attrs.key : ''}}}`,
            ...(child.marks === undefined || child.marks.length === 0 ? {} : { marks: child.marks }),
          }
        : toStoredNode(child);
    const previous = content[content.length - 1];
    if (previous?.type === 'text' && stored.type === 'text' && sameMarks(previous, stored)) {
      content[content.length - 1] = { ...previous, text: `${previous.text ?? ''}${stored.text ?? ''}` };
    } else {
      content.push(stored);
    }
  }
  return { ...node, content };
}

/**
 * Le document tel qu'il s'enregistre : chaque pastille redevient du texte
 * `{{clé}}`, fondu dans le texte voisin de mêmes marques, pour que le rendu PDF
 * et les modèles existants restent inchangés.
 */
export function toStoredDocument(document: TiptapDocument): TiptapDocument {
  return { ...document, content: document.content.map(toStoredNode) };
}
