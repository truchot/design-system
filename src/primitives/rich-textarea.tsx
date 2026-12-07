"use client"

import * as React from "react"
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import { Markdown } from "@tiptap/markdown"
import { Bold, HeadingIcon, Italic, List, ListOrdered } from "../icons"
import "../css/tiptap-core.css"

import { cn } from "../utils"
import { textareaClassNames } from "./textarea"
import { Toggle } from "./toggle"

export interface RichTextareaProps {
  /** Le texte, en Markdown. */
  value: string
  /** Appelé à chaque modification, avec le texte en Markdown. */
  onChange: (markdown: string) => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

interface Tool {
  label: string
  Icon: React.ComponentType<{ className?: string }>
  isActive: (editor: Editor) => boolean
  run: (editor: Editor) => void
}

const TOOLS: Tool[] = [
  {
    label: "Gras",
    Icon: Bold,
    isActive: (editor) => editor.isActive("bold"),
    run: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    label: "Italique",
    Icon: Italic,
    isActive: (editor) => editor.isActive("italic"),
    run: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    label: "Titre",
    Icon: HeadingIcon,
    isActive: (editor) => editor.isActive("heading"),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: "Liste à puces",
    Icon: List,
    isActive: (editor) => editor.isActive("bulletList"),
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Liste numérotée",
    Icon: ListOrdered,
    isActive: (editor) => editor.isActive("orderedList"),
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
]

/** Mise en forme du texte rédigé : la feuille de base de l'app retire puces et tailles de titres. */
const contentClassName = cn(
  "text-base leading-relaxed",
  "[&_h2]:mt-3 [&_h2]:mb-1 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_h3]:font-semibold",
  "[&_p]:my-1 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-0.5",
  "[&_strong]:font-semibold [&_em]:italic",
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0",
  "[&_.is-editor-empty:first-child]:before:text-muted-foreground [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]"
)

/** Les paragraphes vides en fin de texte sortent en `&nbsp;` : ils n'ont rien à faire dans la valeur. */
function toCleanMarkdown(markdown: string): string {
  return markdown.replace(/(?:\s|&nbsp;)+$/u, "")
}

function RichTextareaToolbar({ editor, disabled }: { editor: Editor; disabled?: boolean }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => TOOLS.map((tool) => tool.isActive(current)),
  })

  return (
    <div
      role="toolbar"
      aria-label="Mise en forme"
      className="flex flex-wrap items-center gap-0.5 border-b border-border px-1.5 py-1"
    >
      {TOOLS.map((tool, index) => (
        <Toggle
          key={tool.label}
          size="sm"
          aria-label={tool.label}
          title={tool.label}
          disabled={disabled}
          pressed={active?.[index] ?? false}
          onMouseDown={(event) => event.preventDefault()}
          onPressedChange={() => tool.run(editor)}
        >
          <tool.Icon />
        </Toggle>
      ))}
    </div>
  )
}

/**
 * Zone de texte long avec mise en forme : gras, italique, titres, listes à
 * puces ou numérotées, par une barre d'outils plutôt qu'en tapant du Markdown.
 *
 * La valeur reste du Markdown : c'est ce que le MCP écrit et ce que les PDF
 * mettent en forme. Elle s'emploie comme une `Textarea` contrôlée.
 */
export function RichTextarea({
  value,
  onChange,
  onBlur,
  id,
  placeholder,
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: RichTextareaProps) {
  const lastEmitted = React.useRef(value)
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange

  const attributes: Record<string, string> = {
    role: "textbox",
    "aria-multiline": "true",
    class: "min-h-[160px] px-4 py-3 outline-none",
  }
  if (id) attributes.id = id
  if (ariaLabel) attributes["aria-label"] = ariaLabel
  if (ariaLabelledBy) attributes["aria-labelledby"] = ariaLabelledBy
  if (ariaDescribedBy) attributes["aria-describedby"] = ariaDescribedBy
  if (ariaInvalid) attributes["aria-invalid"] = "true"

  const editor = useEditor({
    immediatelyRender: false,
    // Les styles de base de ProseMirror viennent de `tiptap-core.css` (CSP, a CSP incident).
    injectCSS: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        blockquote: false,
        codeBlock: false,
        code: false,
        horizontalRule: false,
        strike: false,
        link: false,
        underline: false,
        trailingNode: false,
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      Markdown,
    ],
    content: value,
    contentType: "markdown",
    editorProps: { attributes },
    onUpdate: ({ editor: current }) => {
      const markdown = toCleanMarkdown(current.getMarkdown())
      lastEmitted.current = markdown
      onChangeRef.current(markdown)
    },
    onBlur: () => onBlur?.(),
  })

  // Une valeur venue de l'extérieur (réinitialisation du formulaire) remplace le contenu.
  React.useEffect(() => {
    if (!editor || value === lastEmitted.current) return
    lastEmitted.current = value
    editor.commands.setContent(value, { emitUpdate: false, contentType: "markdown" })
  }, [editor, value])

  React.useEffect(() => {
    editor?.setEditable(!disabled)
  }, [editor, disabled])

  return (
    <div
      data-slot="rich-textarea"
      aria-invalid={ariaInvalid || undefined}
      className={cn(
        textareaClassNames,
        // Le focus est dans l'éditeur, pas sur ce cadre : il prend l'anneau de focusRing (celui de Textarea) par focus-within.
        "flex-col p-0 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ring-offset-background",
        className
      )}
    >
      {editor && <RichTextareaToolbar editor={editor} disabled={disabled} />}
      <EditorContent editor={editor} className={contentClassName} />
    </div>
  )
}
