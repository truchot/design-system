'use client';

import * as React from 'react';
import { cn, inputClassName, variablePillClassName } from '../index';
import type { EmailTiptapNode } from './content/EmailContent';
import { EMAIL_EDITOR_NODE } from './content/EmailContentBlock';
import { splitEmailVariables } from './content/emailVariables';
import { Editor, Node } from '@tiptap/core';
import Placeholder from '@tiptap/extension-placeholder';
import StarterKit from '@tiptap/starter-kit';

import type { EmailEditorVariable } from './emailEditorFeatures';
import { EmailVariable } from './extensions/EmailVariable';

export interface EmailSubjectInputHandle {
  /** Insère la variable au curseur, ou à la fin si le champ n'a jamais eu le focus. */
  insertVariable: (key: string) => void;
}

export interface EmailSubjectInputProps {
  /** Objet de départ, ses variables écrites `{{clé}}`. Lu au montage seulement. */
  value: string;
  /** Appelé à chaque frappe, avec l'objet écrit `{{clé}}` pour chaque pastille. */
  onChange: (value: string) => void;
  /** Variables affichées en pastilles ; une clé absente de la liste reste du texte. */
  variables: readonly EmailEditorVariable[];
  /** Identifiant de l'étiquette du champ, qui lui donne son nom accessible. */
  labelledBy: string;
  placeholder?: string;
  /** Classes ajoutées au champ (par exemple une marge pour un bouton superposé). Lues au montage. */
  className?: string;
  ref?: React.Ref<EmailSubjectInputHandle>;
}

/**
 * L'éditeur n'injecte pas sa feuille de base : la politique de sécurité de
 * l'application refuse tout `<style>` sans nonce, en production seulement. Ses
 * deux règles utiles sont donc reprises en classes :
 * - le texte garde ses espaces, comme ProseMirror l'exige ;
 * - l'image vide que ProseMirror pose après une pastille finale reste en ligne
 *   et sans taille ; sinon la feuille de base de Tailwind en ferait un bloc,
 *   c'est-à-dire une ligne de plus.
 * S'y ajoute l'invite d'un objet vide.
 */
const EDITABLE_CLASSES = cn(
  inputClassName,
  'block whitespace-pre-wrap break-words',
  '[&_img.ProseMirror-separator]:inline [&_img.ProseMirror-separator]:size-0',
  '[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-muted-foreground [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]'
);

/** Le document de l'objet : un seul paragraphe, jamais de seconde ligne. */
const SingleLineDocument = Node.create({
  name: 'doc',
  topNode: true,
  content: 'paragraph',
});

/**
 * Objet d'un e-mail, ses variables en **pastilles**, comme dans le corps.
 *
 * Un éditeur d'une seule ligne, sans mise en forme : du texte et des variables.
 * Il est monté dans la page, et non dans le gabarit comme le corps : l'objet ne
 * fait pas partie de l'e-mail rendu. L'objet reste enregistré en texte, chaque
 * pastille écrite `{{clé}}` ; rien ne change pour le serveur, qui revérifie les
 * variables.
 *
 * Champ non contrôlé, comme le composeur : la valeur est lue au montage, et
 * chaque frappe est remontée par `onChange`.
 */
export function EmailSubjectInput({
  value,
  onChange,
  variables,
  labelledBy,
  placeholder,
  className,
  ref,
}: EmailSubjectInputProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const editorRef = React.useRef<Editor | null>(null);
  const hasBeenFocusedRef = React.useRef(false);

  // Lus au montage de l'éditeur, comme dans le composeur : les changer ensuite
  // n'a pas de sens, et les relire évite un remontage à chaque rendu du parent.
  const initialRef = React.useRef({ value, variables, labelledBy, placeholder, className });
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return undefined;
    }

    const initial = initialRef.current;
    const editor = new Editor({
      element: host,
      injectCSS: false,
      extensions: [
        SingleLineDocument,
        StarterKit.configure({
          document: false,
          blockquote: false,
          bold: false,
          bulletList: false,
          code: false,
          codeBlock: false,
          dropcursor: false,
          gapcursor: false,
          hardBreak: false,
          heading: false,
          horizontalRule: false,
          italic: false,
          link: false,
          listItem: false,
          listKeymap: false,
          orderedList: false,
          strike: false,
          trailingNode: false,
          underline: false,
        }),
        EmailVariable.configure({
          labels: Object.fromEntries(initial.variables.map((variable) => [variable.key, variable.label])),
          HTMLAttributes: { class: variablePillClassName },
        }),
        Placeholder.configure({ placeholder: initial.placeholder ?? '' }),
      ],
      content: subjectDocument(initial.value, initial.variables),
      editorProps: {
        attributes: {
          class: cn(EDITABLE_CLASSES, initial.className),
          role: 'textbox',
          'aria-multiline': 'false',
          'aria-labelledby': initial.labelledBy,
        },
        // Un objet tient sur une ligne : Entrée ne fait rien.
        handleKeyDown: (_view, event) => event.key === 'Enter',
        transformPastedText: (text) => text.replace(/\s*[\r\n]+\s*/g, ' '),
      },
      onFocus: () => {
        hasBeenFocusedRef.current = true;
      },
      onUpdate: ({ editor: instance }) => {
        onChangeRef.current(instance.getText({ blockSeparator: ' ' }));
      },
    });
    editorRef.current = editor;

    return () => {
      editorRef.current = null;
      editor.destroy();
    };
  }, []);

  React.useImperativeHandle(
    ref,
    () => ({
      insertVariable: (key) => {
        editorRef.current
          ?.chain()
          .focus(hasBeenFocusedRef.current ? undefined : 'end')
          .insertContent({ type: EMAIL_EDITOR_NODE.variable, attrs: { key } })
          .run();
      },
    }),
    []
  );

  return <div ref={hostRef} />;
}

/** Document de l'éditeur pour un objet : un paragraphe, ses variables connues en pastilles. */
function subjectDocument(subject: string, variables: readonly EmailEditorVariable[]) {
  const keys = new Set(variables.map((variable) => variable.key));
  const content: EmailTiptapNode[] = splitEmailVariables(subject, keys).map((segment) =>
    segment.kind === 'variable'
      ? { type: EMAIL_EDITOR_NODE.variable, attrs: { key: segment.key } }
      : { type: 'text', text: segment.text }
  );

  return { type: 'doc', content: [content.length > 0 ? { type: 'paragraph', content } : { type: 'paragraph' }] };
}
