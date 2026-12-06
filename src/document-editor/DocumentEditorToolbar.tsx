'use client';

import { memo } from 'react';
import type { Editor } from '@tiptap/react';
import { useEditorState } from '@tiptap/react';
import {
  BlockOptionsMenu,
  BlockPositionControls,
  BlockToolbar,
  BlockToolbarButton,
  BlockToolbarGroup,
  BlockTypeMenu,
  VariableMenu,
  type BlockMenuChoice,
} from '../index';
import {
  Bold,
  FilePlus,
  Plus,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Image,
  Italic,
  List,
  ListOrdered,
  Pilcrow,
} from '../icons';
import type { TemplateVariableData } from './model/TemplateVariable';
import { PAGE_BREAK_SHORTCUT } from './extensions/PageBreak';

interface DocumentEditorToolbarProps {
  editor: Editor | null;
  variables?: TemplateVariableData[];
  onInsertVariable?: (key: string) => void;
  /** Ouvre la saisie d'une formule ; absent, l'outil « Formule » n'est pas proposé. */
  onOpenFormula?: () => void;
  /** Le nom du bloc logo dans le menu des types de bloc (« Logo » par défaut). */
  logoLabel?: string;
}

/** Nom accessible de la barre. */
export const TOOLBAR_LABEL = 'Mise en forme du modèle';

const HEADING_ICONS = [Heading1, Heading2, Heading3, Heading4, Heading5, Heading6] as const;
const HEADING_LEVELS = [1, 2, 3, 4, 5, 6] as const;
type HeadingLevel = (typeof HEADING_LEVELS)[number];

const PARAGRAPH: BlockMenuChoice = { id: 'paragraph', label: 'Paragraphe', icon: Pilcrow };
const BULLET_LIST: BlockMenuChoice = { id: 'bulletList', label: 'Liste à puces', icon: List };
const ORDERED_LIST: BlockMenuChoice = { id: 'orderedList', label: 'Liste numérotée', icon: ListOrdered };
/** Pas un type de bloc à proprement parler : le choisir coupe la page au curseur. */
const PAGE_BREAK: BlockMenuChoice = { id: 'pageBreak', label: 'Saut de page', icon: FilePlus, shortcut: PAGE_BREAK_SHORTCUT };
/** Insère le logo au-dessus du bloc courant (ou à la place d'un paragraphe vide). */
const ORGANIZATION_LOGO: BlockMenuChoice = { id: 'organizationLogo', label: 'Logo', icon: Image };

function heading(level: HeadingLevel): BlockMenuChoice {
  return { id: `heading-${level}`, label: `Titre ${level}`, icon: HEADING_ICONS[level - 1] };
}

/** Les titres courants d'un modèle ; un titre 5 ou 6 déjà présent s'y ajoute quand on y est. */
const COMMON_HEADINGS = [1, 2, 3, 4] as const;

interface ToolbarState {
  active: BlockMenuChoice;
  inFooter: boolean;
  isBold: boolean;
  isItalic: boolean;
}

function isInFooter(editor: Editor): boolean {
  const { $anchor } = editor.state.selection;
  for (let depth = $anchor.depth; depth > 0; depth--) {
    if ($anchor.node(depth).type.name === 'pageFooter') return true;
  }
  return false;
}

function activeBlockOf(editor: Editor): BlockMenuChoice {
  // Listes d'abord : un élément de liste contient des paragraphes.
  if (editor.isActive('orderedList')) return ORDERED_LIST;
  if (editor.isActive('bulletList')) return BULLET_LIST;
  const level = HEADING_LEVELS.find((candidate) => editor.isActive('heading', { level: candidate }));
  return level === undefined ? PARAGRAPH : heading(level);
}

function deriveToolbarState(editor: Editor): ToolbarState {
  return {
    active: activeBlockOf(editor),
    inFooter: isInFooter(editor),
    isBold: editor.isActive('bold'),
    isItalic: editor.isActive('italic'),
  };
}

/** Convertit le bloc courant : on sort d'abord d'une liste, puis on pose le type voulu. */
function setBlockType(editor: Editor, id: string): void {
  if (isInFooter(editor)) return;
  if (id === PAGE_BREAK.id) {
    editor.chain().focus().insertPageBreak().run();
    return;
  }
  if (id === ORGANIZATION_LOGO.id) {
    editor.chain().focus().insertOrganizationLogo().run();
    return;
  }
  const inBullet = editor.isActive('bulletList');
  const inOrdered = editor.isActive('orderedList');

  if (id === 'bulletList' || id === 'orderedList') {
    if (id === 'bulletList' && !inBullet) editor.chain().focus().toggleBulletList().run();
    if (id === 'orderedList' && !inOrdered) editor.chain().focus().toggleOrderedList().run();
    return;
  }

  if (inBullet) editor.chain().focus().toggleBulletList().run();
  else if (inOrdered) editor.chain().focus().toggleOrderedList().run();

  if (id.startsWith('heading-')) {
    const level = Number(id.slice('heading-'.length)) as HeadingLevel;
    editor.chain().focus().setHeading({ level }).run();
    return;
  }
  editor.chain().focus().setParagraph().run();
}

/**
 * Barre d'outils du bloc d'un modèle de document, détachée au-dessus du bloc
 * où l'on écrit (voir `DocumentEditor`), en segments à la manière de l'éditeur
 * de blocs de WordPress, comme celle de l'éditeur d'e-mail :
 *
 * - **Bloc** : son type (paragraphe, titre, liste), l'insertion du logo ou
 *   d'un saut de page au curseur, et les flèches qui le déplacent ;
 * - **Mise en forme** : gras, italique ;
 * - **Variables**, qui offre aussi « Créer une formule personnalisée » ;
 * - **Options du bloc** (⋮) : copier, couper, dupliquer, insérer, supprimer.
 *
 * Dans le pied de page, le type de bloc ne change pas : il reste un
 * paragraphe, comme le rendu PDF l'attend.
 */
export const DocumentEditorToolbar = memo(function DocumentEditorToolbar({ editor, variables, onInsertVariable, onOpenFormula, logoLabel = ORGANIZATION_LOGO.label }: DocumentEditorToolbarProps) {
  const state = useEditorState<ToolbarState | null>({
    editor,
    selector: (ctx) => (ctx.editor ? deriveToolbarState(ctx.editor) : null),
  });

  if (editor === null || state === null) return null;

  const { active, inFooter, isBold, isItalic } = state;
  const headings = COMMON_HEADINGS.map((level) => heading(level));
  if (active.id.startsWith('heading-') && !headings.some((choice) => choice.id === active.id)) headings.push(active);
  const choices = [PARAGRAPH, ...headings, BULLET_LIST, ORDERED_LIST, { ...ORGANIZATION_LOGO, label: logoLabel }, PAGE_BREAK];

  return (
    <BlockToolbar label={TOOLBAR_LABEL}>
      <BlockToolbarGroup label="Bloc">
        <BlockTypeMenu
          choices={choices}
          active={active}
          disabled={inFooter}
          onSelect={(id) => setBlockType(editor, id)}
        />
        <BlockPositionControls editor={editor} />
      </BlockToolbarGroup>

      <BlockToolbarGroup label="Mise en forme">
        <BlockToolbarButton
          label="Gras"
          shortcut="Mod-b"
          icon={Bold}
          pressed={isBold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <BlockToolbarButton
          label="Italique"
          shortcut="Mod-i"
          icon={Italic}
          pressed={isItalic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
      </BlockToolbarGroup>

      {variables && variables.length > 0 && onInsertVariable && (
        <BlockToolbarGroup label="Variables">
          {/* Une formule est une donnée dynamique comme les autres : elle se crée depuis le même menu. */}
          <VariableMenu
            variables={variables}
            onSelect={onInsertVariable}
            actions={onOpenFormula ? [{ label: 'Créer une formule personnalisée', icon: Plus, onSelect: onOpenFormula }] : undefined}
            showKeys
          />
        </BlockToolbarGroup>
      )}

      <BlockToolbarGroup label="Options du bloc">
        <BlockOptionsMenu editor={editor} />
      </BlockToolbarGroup>
    </BlockToolbar>
  );
});
