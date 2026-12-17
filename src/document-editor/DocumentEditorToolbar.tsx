'use client';

import { memo, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { useEditorState } from '@tiptap/react';
import { NodeSelection } from '@tiptap/pm/state';
import {
  BlockOptionsMenu,
  BlockPositionControls,
  BlockToolbar,
  BlockToolbarButton,
  BlockToolbarGroup,
  BlockTypeMenu,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FLOATING_TOOLBAR_MENU_OFFSET,
  VariableMenu,
  type BlockMenuChoice,
} from '../index';
import {
  AlignLeft,
  AlignRight,
  Bold,
  FilePlus,
  Plus,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Image as ImageIcon,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Pilcrow,
  Upload,
} from '../icons';
import type { TemplateVariableData } from './model/TemplateVariable';
import { PAGE_BREAK_SHORTCUT } from './extensions/PageBreak';
import { IMAGE_NODE, type ImageAttributes } from './extensions/ImageBlock';
import type { DocumentCustomBlock } from './extensions/CustomBlock';
import { DOCUMENT_EDITOR_BLOCKS, applicationBlocksOf, type DocumentBlock } from './blocks';
import { ImageFileInput, replaceWithNotice, uploadWithNotice, useImageEditing } from './imageEditing';

interface DocumentEditorToolbarProps {
  editor: Editor | null;
  variables?: TemplateVariableData[];
  onInsertVariable?: (key: string) => void;
  /** Ouvre la saisie d'une formule ; absent, l'outil « Formule » n'est pas proposé. */
  onOpenFormula?: () => void;
  /** Les blocs proposés dans le menu des types de bloc, dans cet ordre (par défaut, ceux de l'éditeur). */
  blocks?: readonly DocumentBlock[];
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
/** Insère un bloc Image au-dessus du bloc courant (ou à la place d'un paragraphe vide). */
const IMAGE: BlockMenuChoice = { id: 'image', label: 'Image', icon: ImageIcon };

function heading(level: HeadingLevel): BlockMenuChoice {
  return { id: `heading-${level}`, label: `Titre ${level}`, icon: HEADING_ICONS[level - 1] };
}

const BUILT_IN_CHOICES = { paragraph: PARAGRAPH, bulletList: BULLET_LIST, orderedList: ORDERED_LIST, image: IMAGE } as const;

/** Les titres courants d'un modèle ; un titre 5 ou 6 déjà présent s'y ajoute quand on y est. */
const COMMON_HEADINGS = [1, 2, 3, 4] as const;

interface ToolbarState {
  active: BlockMenuChoice;
  /** Le bloc sélectionné est une image : il n'a pas de texte à mettre en forme. */
  onImage: ImageAttributes | null;
  /** Le bloc sélectionné est un bloc de l'application (son nom) : rien à mettre en forme non plus. */
  onCustomBlock: string | null;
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

function selectedImage(editor: Editor): ImageAttributes | null {
  const { selection } = editor.state;
  return selection instanceof NodeSelection && selection.node.type.name === IMAGE_NODE
    ? (selection.node.attrs as ImageAttributes)
    : null;
}

/** Le nom du bloc de l'application sélectionné, s'il en est un. */
function selectedCustomBlock(editor: Editor, blocks: readonly DocumentCustomBlock[]): string | null {
  const { selection } = editor.state;
  if (!(selection instanceof NodeSelection)) return null;
  const name = selection.node.type.name;
  return blocks.some((block) => block.name === name) ? name : null;
}

const customChoice = (block: DocumentCustomBlock): BlockMenuChoice => ({ id: block.name, label: block.label, icon: block.icon });

function activeBlockOf(editor: Editor, blocks: readonly DocumentCustomBlock[]): BlockMenuChoice {
  if (selectedImage(editor)) return IMAGE;
  const custom = blocks.find((block) => block.name === selectedCustomBlock(editor, blocks));
  if (custom) return customChoice(custom);
  // Listes d'abord : un élément de liste contient des paragraphes.
  if (editor.isActive('orderedList')) return ORDERED_LIST;
  if (editor.isActive('bulletList')) return BULLET_LIST;
  const level = HEADING_LEVELS.find((candidate) => editor.isActive('heading', { level: candidate }));
  return level === undefined ? PARAGRAPH : heading(level);
}

function deriveToolbarState(editor: Editor, blocks: readonly DocumentCustomBlock[]): ToolbarState {
  return {
    active: activeBlockOf(editor, blocks),
    onImage: selectedImage(editor),
    onCustomBlock: selectedCustomBlock(editor, blocks),
    inFooter: isInFooter(editor),
    isBold: editor.isActive('bold'),
    isItalic: editor.isActive('italic'),
  };
}

/**
 * Le menu des types de bloc : la liste des blocs, dans son ordre. Sur une
 * image ou un bloc de l'application (`onAtom`), « Saut de page » n'y est pas :
 * l'atome se transforme en bloc de texte, mais un saut de page se pose dans
 * le texte. Un titre 5 ou 6 où l'on se trouve s'ajoute aux titres courants.
 */
export function blockMenuChoices(blocks: readonly DocumentBlock[], active: BlockMenuChoice, onAtom: boolean): BlockMenuChoice[] {
  const headings = COMMON_HEADINGS.map((level) => heading(level));
  if (active.id.startsWith('heading-') && !headings.some((choice) => choice.id === active.id)) headings.push(active);
  return blocks.flatMap((block): BlockMenuChoice[] => {
    if (typeof block !== 'string') return [customChoice(block)];
    if (block === 'headings') return headings;
    if (block === 'pageBreak') return onAtom ? [] : [PAGE_BREAK];
    return [BUILT_IN_CHOICES[block]];
  });
}

/** Convertit le bloc courant : on sort d'abord d'une liste, puis on pose le type voulu. */
function setBlockType(editor: Editor, id: string, blocks: readonly DocumentCustomBlock[] = []): void {
  if (isInFooter(editor)) return;
  if (id === PAGE_BREAK.id) {
    editor.chain().focus().insertPageBreak().run();
    return;
  }
  const custom = blocks.some((block) => block.name === id);
  const selectedCustom = selectedCustomBlock(editor, blocks);
  if (selectedImage(editor) || selectedCustom) {
    // L'image (ou le bloc de l'application) devient un bloc de texte vide, à la manière d'une transformation de bloc.
    if ((selectedImage(editor) && id === IMAGE.id) || id === selectedCustom) return;
    const { from, to } = editor.state.selection;
    editor
      .chain()
      .focus()
      .insertContentAt({ from, to }, { type: 'paragraph' })
      .setTextSelection(from + 1)
      .run();
  }
  if (id === IMAGE.id) {
    editor.chain().focus().insertImageBlock().run();
    return;
  }
  if (custom) {
    editor.chain().focus().insertCustomBlock(id).run();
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
 * - **Bloc** : son type (paragraphe, titre, liste), l'insertion d'une image
 *   ou d'un saut de page au curseur, et les flèches qui le déplacent ;
 * - **Image**, quand le bloc sélectionné est une image : « Modifier l’image »,
 *   un seul menu pour changer de source (une variable image ou un fichier)
 *   ou remplacer l'image de la variable (le texte n'y a rien à mettre en
 *   forme : gras, italique et variables disparaissent) ;
 * - **Mise en forme** : gras, italique ;
 * - **Variables**, qui offre aussi « Créer une formule personnalisée » ;
 * - **Options du bloc** (⋮) : copier, couper, dupliquer, insérer, supprimer.
 *
 * Dans le pied de page, le type de bloc ne change pas : il reste un
 * paragraphe, comme le rendu PDF l'attend.
 */
export const DocumentEditorToolbar = memo(function DocumentEditorToolbar({
  editor,
  variables,
  onInsertVariable,
  onOpenFormula,
  blocks = DOCUMENT_EDITOR_BLOCKS,
}: DocumentEditorToolbarProps) {
  const applicationBlocks = applicationBlocksOf(blocks);
  const state = useEditorState<ToolbarState | null>({
    editor,
    selector: (ctx) => (ctx.editor ? deriveToolbarState(ctx.editor, applicationBlocks) : null),
  });

  if (editor === null || state === null) return null;

  const { active, onImage, onCustomBlock, inFooter, isBold, isItalic } = state;
  // Une image ou un bloc de l'application n'a pas de texte à mettre en forme.
  const onAtom = onImage !== null || onCustomBlock !== null;
  const choices = blockMenuChoices(blocks, active, onAtom);

  return (
    <BlockToolbar label={TOOLBAR_LABEL}>
      <BlockToolbarGroup label="Bloc">
        <BlockTypeMenu
          choices={choices}
          active={active}
          disabled={inFooter}
          onSelect={(id) => setBlockType(editor, id, applicationBlocks)}
        />
        <BlockPositionControls editor={editor} />
      </BlockToolbarGroup>

      {onImage && <ImageTools editor={editor} image={onImage} />}

      {!onAtom && (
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
      )}

      {!onAtom && variables && variables.length > 0 && onInsertVariable && (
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

/**
 * Outils du bloc Image : un seul bouton, « Modifier l'image », dont le menu
 * propose une autre variable image, un fichier déposé pour ce document, ou le
 * remplacement de l'image de la variable (là où l'application la garde, donc
 * partout où elle sert). La source actuelle est dans l'infobulle.
 */
function ImageTools({ editor, image }: { editor: Editor; image: ImageAttributes }) {
  const { variables, uploadImage, replaceVariableImage } = useImageEditing();
  const input = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  // Le fichier choisi devient la source du bloc (« Déposer un fichier ») ou l'image de la variable (« Remplacer »).
  const intent = useRef<'source' | 'replace'>('source');
  const variable = image.variable ? variables.find((candidate) => candidate.key === image.variable) : undefined;
  const sourceLabel = variable?.label ?? (image.src ? 'Fichier' : 'Aucune');
  const canReplaceVariable = Boolean(variable && replaceVariableImage);
  const label = `Modifier l’image (source : ${sourceLabel})`;

  const send = async (file: File) => {
    setSending(true);
    try {
      if (intent.current === 'replace' && variable && replaceVariableImage) {
        await replaceWithNotice(replaceVariableImage, variable, file);
      } else if (uploadImage) {
        const address = await uploadWithNotice(uploadImage, file);
        if (address) editor.chain().focus().setImageSource({ src: address }).run();
      }
    } finally {
      setSending(false);
    }
  };

  const pickFile = (next: 'source' | 'replace') => {
    intent.current = next;
    input.current?.click();
  };

  return (
    <BlockToolbarGroup label="Image">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <BlockToolbarButton
            label={label}
            aria-label={label}
            icon={sending ? Loader2 : ImageIcon}
            text="Modifier l’image"
            disabled={sending}
            className={sending ? '[&_svg:first-child]:animate-spin' : undefined}
            menu
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          sideOffset={FLOATING_TOOLBAR_MENU_OFFSET}
          align="start"
          className="min-w-48 border-toolbar-border"
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          {variables.map((candidate) => (
            <DropdownMenuItem key={candidate.key} onSelect={() => editor.chain().focus().setImageSource({ variable: candidate.key }).run()}>
              <ImageIcon className="size-4" />
              {candidate.label}
            </DropdownMenuItem>
          ))}
          {(uploadImage || canReplaceVariable) && variables.length > 0 && <DropdownMenuSeparator />}
          {uploadImage && (
            <DropdownMenuItem onSelect={() => pickFile('source')}>
              <Upload className="size-4" />
              Déposer un fichier…
            </DropdownMenuItem>
          )}
          {canReplaceVariable && variable && (
            <DropdownMenuItem onSelect={() => pickFile('replace')}>
              <Upload className="size-4" />
              Remplacer « {variable.label} »…
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {(uploadImage || canReplaceVariable) && <ImageFileInput ref={input} onFile={(file) => void send(file)} />}
      <BlockToolbarButton
        label="Sur sa ligne"
        icon={AlignLeft}
        pressed={image.align !== 'right'}
        onClick={() => editor.chain().focus().setImageAlign(null).run()}
      />
      <BlockToolbarButton
        label="À droite du bloc suivant"
        icon={AlignRight}
        pressed={image.align === 'right'}
        onClick={() => editor.chain().focus().setImageAlign('right').run()}
      />
    </BlockToolbarGroup>
  );
}
