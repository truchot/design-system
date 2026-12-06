'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Extension, Node, type JSONContent } from '@tiptap/core';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { Node as PmNode } from '@tiptap/pm/model';
import { cn } from '../../index';
import { parseCalculation } from './engine/parseCalculation';
import { formulaSegments } from './engine/parseFormula';
import { templateVariablePattern } from '../model/TemplateVariable';
import { TEMPLATE_VARIABLE_NODE, TemplateVariableNode } from '../extensions/TemplateVariableNode';
import { formulaData } from './formulaComposerModel';
import { useFormulaCatalog } from './formulaCatalog';
import type { FormulaCatalog } from './editorCalculations';

// Le champ où l'on tape une formule : une ligne de texte où les données sont
// des pastilles, les opérations colorées et l'erreur soulignée. Ce qu'il
// rend est la formule en langage de formule : `{{training_hours}} ÷ 7`.

/** Une formule lue dans le champ : sa source, et la position dans le champ de chacun de ses caractères. */
interface FieldSource {
  source: string;
  positions: number[];
}

/** La formule du champ ; les espaces répétés comptent pour un, comme pour le langage. */
function sourceOf(doc: PmNode): FieldSource {
  let source = '';
  const positions: number[] = [];
  doc.descendants((node, position) => {
    if (node.isText) {
      const text = node.text ?? '';
      for (let index = 0; index < text.length; index += 1) {
        const char = /\s/.test(text[index]) ? ' ' : text[index];
        if (char === ' ' && source.endsWith(' ')) continue;
        source += char;
        positions.push(position + index);
      }
    } else if (node.type.name === TEMPLATE_VARIABLE_NODE) {
      const text = `{{${String(node.attrs.key ?? '')}}}`;
      source += text;
      for (let index = 0; index < text.length; index += 1) positions.push(position);
    }
    return true;
  });
  const leading = source.length - source.trimStart().length;
  return { source: source.trim(), positions: positions.slice(leading) };
}

/** La position de fin, dans le champ, du caractère `index` de la source. */
function endOf(field: FieldSource, index: number, doc: PmNode): number {
  const position = field.positions[index];
  const node = doc.nodeAt(position);
  return position + (node && !node.isText ? node.nodeSize : 1);
}

function decorationsOf(doc: PmNode, catalog: FormulaCatalog): DecorationSet {
  const field = sourceOf(doc);
  const decorations: Decoration[] = [];
  for (const segment of formulaSegments(field.source)) {
    if (segment.kind !== 'operator') continue;
    decorations.push(
      Decoration.inline(field.positions[segment.at], endOf(field, segment.at + segment.text.length - 1, doc), {
        class: 'font-semibold text-primary',
        'data-formula-operator': '',
      }),
    );
  }

  const parsed = field.source === '' ? null : parseCalculation(field.source, catalog.variables);
  if (parsed?.isFailure) {
    const segments = formulaSegments(field.source);
    const at = Math.min(parsed.error.position, field.source.length);
    // En fin de formule, l'erreur porte sur le dernier morceau écrit.
    const segment =
      at >= field.source.length
        ? segments[segments.length - 1]
        : (segments.find((candidate) => candidate.at <= at && at < candidate.at + candidate.text.length) ?? null);
    if (segment) {
      decorations.push(
        Decoration.inline(field.positions[segment.at], endOf(field, segment.at + segment.text.length - 1, doc), {
          class: 'underline decoration-destructive decoration-wavy underline-offset-4',
          'data-formula-error-mark': '',
        }),
      );
    }
  }
  return DecorationSet.create(doc, decorations);
}

const highlightKey = new PluginKey<DecorationSet>('formulaHighlight');

/** Colore les opérations et souligne l'erreur, à chaque changement de la formule. */
const FormulaHighlight = Extension.create<{ getCatalog: () => FormulaCatalog }>({
  name: 'formulaHighlight',
  addOptions() {
    return { getCatalog: () => ({ variables: [], exampleValues: {} }) };
  },
  addProseMirrorPlugins() {
    const { getCatalog } = this.options;
    return [
      new Plugin<DecorationSet>({
        key: highlightKey,
        state: {
          init: (_, state) => decorationsOf(state.doc, getCatalog()),
          apply: (transaction, previous) => (transaction.docChanged ? decorationsOf(transaction.doc, getCatalog()) : previous),
        },
        props: { decorations: (state) => highlightKey.getState(state) },
      }),
    ];
  },
});

const FormulaDocument = Node.create({ name: 'doc', topNode: true, content: 'paragraph' });
const FormulaLine = Node.create({
  name: 'paragraph',
  content: 'inline*',
  parseHTML: () => [{ tag: 'p' }],
  renderHTML: () => ['p', 0],
});
const FormulaText = Node.create({ name: 'text', group: 'inline' });

/** Une formule source en contenu du champ : son texte, ses données en pastilles. */
function contentOf(formula: string): JSONContent {
  const content: JSONContent[] = [];
  let last = 0;
  for (const match of formula.matchAll(templateVariablePattern())) {
    const at = match.index ?? 0;
    if (at > last) content.push({ type: 'text', text: formula.slice(last, at) });
    content.push({ type: TEMPLATE_VARIABLE_NODE, attrs: { key: match[1] } });
    last = at + match[0].length;
  }
  if (last < formula.length) content.push({ type: 'text', text: formula.slice(last) });
  return { type: 'doc', content: [{ type: 'paragraph', content }] };
}

/** Le mot tapé juste avant le curseur (deux lettres au moins), `null` sinon. */
function wordBeforeCaret(editor: Editor): string | null {
  const { $from, empty } = editor.state.selection;
  if (!empty) return null;
  const before = $from.parent.textBetween(0, $from.parentOffset, undefined, '￼');
  const word = /[\p{L}’'_]+$/u.exec(before)?.[0] ?? '';
  return word.length >= 2 ? word : null;
}

export interface FormulaFieldHandle {
  /** Remplace le mot tapé avant le curseur par la donnée, en pastille. */
  insertData(key: string): void;
  /** Écrit au curseur (une opération, une parenthèse). */
  insertText(text: string): void;
  focus(): void;
}

interface FormulaFieldProps {
  initialFormula: string;
  onChange(change: { formula: string; word: string | null }): void;
  onEscape(): void;
  className?: string;
}

export const FormulaField = forwardRef<FormulaFieldHandle, FormulaFieldProps>(function FormulaField(
  { initialFormula, onChange, onEscape, className },
  ref,
) {
  const catalog = useFormulaCatalog();
  const catalogRef = useRef(catalog);
  catalogRef.current = catalog;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  const report = (editor: Editor) =>
    onChangeRef.current({ formula: sourceOf(editor.state.doc).source, word: wordBeforeCaret(editor) });

  const editor = useEditor({
    immediatelyRender: false,
    injectCSS: false,
    autofocus: 'end',
    extensions: [
      FormulaDocument,
      FormulaLine,
      FormulaText,
      TemplateVariableNode.configure({ getVariables: () => formulaData(catalogRef.current) }),
      FormulaHighlight.configure({ getCatalog: () => catalogRef.current }),
      Extension.create({
        name: 'formulaKeys',
        addKeyboardShortcuts: () => ({
          // Une formule tient sur une ligne.
          Enter: () => true,
          'Shift-Enter': () => true,
          Escape: () => {
            onEscapeRef.current();
            return true;
          },
        }),
      }),
    ],
    content: contentOf(initialFormula),
    editorProps: {
      attributes: {
        'aria-label': 'Formule',
        'data-formula-field': '',
        role: 'textbox',
        'aria-multiline': 'false',
        class: cn(
          'min-h-10 rounded-md border border-input bg-background px-3 py-2 text-base outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring [&_p]:m-0',
        ),
      },
    },
    onCreate: ({ editor: created }) => report(created),
    onUpdate: ({ editor: updated }) => report(updated),
    onSelectionUpdate: ({ editor: updated }) => report(updated),
  });

  useImperativeHandle(
    ref,
    () => ({
      insertData(key) {
        if (!editor) return;
        const word = wordBeforeCaret(editor) ?? '';
        const { from } = editor.state.selection;
        editor
          .chain()
          .focus()
          .deleteRange({ from: from - word.length, to: from })
          .insertContent({ type: TEMPLATE_VARIABLE_NODE, attrs: { key } })
          .run();
      },
      insertText(text) {
        editor?.chain().focus().insertContent(text).run();
      },
      focus() {
        editor?.commands.focus('end');
      },
    }),
    [editor],
  );

  return <EditorContent editor={editor} className={className} />;
});
