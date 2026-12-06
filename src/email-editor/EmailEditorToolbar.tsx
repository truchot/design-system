'use client';

import {
  BlockOptionsMenu,
  BlockPositionControls,
  BlockToolbar,
  BlockToolbarButton,
  BlockToolbarGroup,
  BlockTypeMenu,
  MoreFormattingMenu,
  useEditorRevision,
  VariableMenu,
} from '../index';
import { Bold, Heading2, Italic, List, ListOrdered, MousePointerClick, Pilcrow } from '../icons';
import { EMAIL_EDITOR_NODE } from './content/EmailContentBlock';
import type { Editor } from '@tiptap/core';
import { TextSelection } from '@tiptap/pm/state';
import * as React from 'react';

import { linkVariablesOf, type EmailEditorFeatures } from './emailEditorFeatures';
import { ButtonLinkPopover, MakeButtonPopover, type ButtonTargets } from './ButtonPopover';
import { InsertImageDialog } from './InsertImageDialog';
import { LinkPopover } from './LinkPopover';

export interface EmailEditorToolbarProps {
  /** `null` tant que l'éditeur n'est pas monté. */
  editor: Editor | null;
  features: EmailEditorFeatures;
  /** Nom accessible de la barre, propre à l'usage : « Mise en forme de la campagne ». */
  label: string;
}

/**
 * Blocs convertibles l'un en l'autre depuis le sélecteur de bloc : ceux qui
 * portent du texte. Une image n'en fait pas partie.
 */
const BLOCK_TYPES = {
  heading: { id: 'heading', label: 'Titre', icon: Heading2 },
  paragraph: { id: 'paragraph', label: 'Paragraphe', icon: Pilcrow },
  bulletList: { id: 'bulletList', label: 'Liste à puces', icon: List },
  orderedList: { id: 'orderedList', label: 'Liste numérotée', icon: ListOrdered },
  button: { id: 'button', label: 'Bouton', icon: MousePointerClick },
} as const;

type BlockType = (typeof BLOCK_TYPES)[keyof typeof BLOCK_TYPES];

/**
 * Barre d'outils flottante, ancrée au bloc sélectionné, en segments à la
 * manière de l'éditeur de blocs de WordPress :
 *
 * - **Bloc** : son type, qu'un menu change, et les flèches qui le déplacent ;
 * - **Mise en forme** : gras, italique, lien, et le barré sous un chevron ;
 * - **Variables**, si l'usage en déclare ;
 * - **Bouton**, curseur dans un bouton : le lien du bouton ;
 * - **Insertion** : image ;
 * - **Options du bloc** (⋮) : copier, couper, dupliquer, insérer, supprimer.
 *
 * La mise en forme et les variables ne paraissent que sur un bloc de texte :
 * elles n'ont aucun sens sur une image, et le texte d'un bouton n'en porte
 * pas. Un outil que l'usage n'autorise pas n'est pas affiché : c'est le schéma
 * qui restreint le contenu. Tout est composé de primitives du design system.
 */
export function EmailEditorToolbar({ editor, features, label }: EmailEditorToolbarProps) {
  // L'éditeur vient de `@tiptap/core` : rien ne réabonne ce composant à ses
  // transactions sans ce crochet, et les états actifs resteraient ceux du montage.
  useEditorRevision(editor);
  const [makingButton, setMakingButton] = React.useState<{ label: string } | null>(null);

  if (editor === null) {
    return null;
  }

  // Quand une image est sélectionnée, la fenêtre change de rôle : elle modifie le
  // texte alternatif au lieu d'en insérer une. Sans cela, une image collée sans
  // texte alternatif rendrait le contenu inenregistrable sans la supprimer.
  const selectedImageAltText =
    features.image !== undefined && editor.isActive(EMAIL_EDITOR_NODE.image)
      ? stringAttribute(editor, EMAIL_EDITOR_NODE.image, 'alt')
      : undefined;

  const activeBlock = activeBlockOf(editor);
  const activeTextBlock = activeBlock === BLOCK_TYPES.button ? null : activeBlock;
  const variables = features.variables ?? [];
  const linkVariables = linkVariablesOf(features);
  // Un modèle sans variable de lien n'a pas de bouton : sa seule cible
  // autorisée serait une variable de lien.
  const canMakeButton = features.buttonTargets === 'https' || linkVariables.length > 0;
  const buttonTargets: ButtonTargets = features.buttonTargets === 'https' ? 'https' : linkVariables;
  const textTypes: BlockType[] = [
    BLOCK_TYPES.heading,
    BLOCK_TYPES.paragraph,
    BLOCK_TYPES.bulletList,
    BLOCK_TYPES.orderedList,
  ];
  const blockTypes: BlockType[] = canMakeButton ? [...textTypes, BLOCK_TYPES.button] : textTypes;

  function setBlockType(id: string): void {
    if (id === BLOCK_TYPES.button.id) {
      if (activeBlock !== BLOCK_TYPES.button) {
        // Le bloc ne change qu'une fois la cible donnée : la fenêtre s'ouvre
        // sur le texte du bloc, et l'annuler le laisse tel quel.
        setMakingButton({ label: editor === null ? '' : plainTextOfBlock(editor) });
      }
      return;
    }

    if (editor !== null) {
      convertTextBlock(editor, id);
    }
  }

  return (
    <BlockToolbar label={label}>
      <BlockToolbarGroup label="Bloc">
        {activeBlock !== null && (
          <MakeButtonPopover
            targets={buttonTargets}
            open={makingButton !== null}
            onOpenChange={(open) => {
              if (!open) {
                setMakingButton(null);
                editor.commands.focus();
              }
            }}
            initialLabel={makingButton?.label ?? ''}
            onMake={({ label: buttonLabel, href }) => replaceBlockWithButton(editor, buttonLabel, href)}
          >
            <span className="flex">
              {/* Pendant la saisie du lien, le bloc est déjà, pour le rédacteur, un
                  bouton : le sélecteur le montre, même s'il ne change qu'à la validation. */}
              <BlockTypeMenu
                choices={blockTypes}
                active={makingButton === null ? activeBlock : BLOCK_TYPES.button}
                onSelect={setBlockType}
              />
            </span>
          </MakeButtonPopover>
        )}
        <BlockPositionControls editor={editor} />
      </BlockToolbarGroup>

      {activeTextBlock !== null && (
        <BlockToolbarGroup label="Mise en forme">
          <BlockToolbarButton
            label="Gras"
            shortcut="Mod-b"
            icon={Bold}
            pressed={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          />
          <BlockToolbarButton
            label="Italique"
            shortcut="Mod-i"
            icon={Italic}
            pressed={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          />
          <LinkPopover editor={editor} linkVariables={linkVariables} />
          <MoreFormattingMenu
            toggles={[
              {
                label: 'Barré',
                shortcut: 'Mod-Shift-s',
                checked: editor.isActive('strike'),
                onToggle: () => editor.chain().focus().toggleStrike().run(),
              },
            ]}
          />
        </BlockToolbarGroup>
      )}

      {activeTextBlock !== null && variables.length > 0 && (
        <BlockToolbarGroup label="Variables">
          <VariableMenu
            variables={variables}
            onSelect={(key) =>
              editor.chain().focus().insertContent({ type: EMAIL_EDITOR_NODE.variable, attrs: { key } }).run()
            }
          />
        </BlockToolbarGroup>
      )}

      {activeBlock === BLOCK_TYPES.button && canMakeButton && (
        <BlockToolbarGroup label="Bouton">
          {/* La cible d'un bouton ne se voit pas dans son texte : elle se modifie
              ici, comme le texte alternatif d'une image dans sa fenêtre. */}
          <ButtonLinkPopover
            targets={buttonTargets}
            href={stringAttribute(editor, EMAIL_EDITOR_NODE.button, 'href')}
            onHrefChange={(href) => editor.chain().focus().updateAttributes(EMAIL_EDITOR_NODE.button, { href }).run()}
          />
        </BlockToolbarGroup>
      )}

      {features.image !== undefined && (
        <BlockToolbarGroup label="Insertion">
          <InsertImageDialog
            upload={features.image}
            editingAltText={selectedImageAltText}
            onAltTextChange={(alt) => editor.chain().focus().updateAttributes(EMAIL_EDITOR_NODE.image, { alt }).run()}
            onInsert={({ src, alt }) =>
              editor.chain().focus().insertContent({ type: EMAIL_EDITOR_NODE.image, attrs: { src, alt } }).run()
            }
          />
        </BlockToolbarGroup>
      )}

      <BlockToolbarGroup label="Options du bloc">
        <BlockOptionsMenu editor={editor} />
      </BlockToolbarGroup>
    </BlockToolbar>
  );
}

function stringAttribute(editor: Editor, node: string, name: string): string {
  const value: unknown = editor.getAttributes(node)[name];
  return typeof value === 'string' ? value : '';
}

/**
 * Type du bloc sous le curseur, ou `null` sur une image.
 *
 * Les six niveaux de titre sont reconnus à la lecture d'un collage, mais la
 * normalisation les réduit tous à un seul bloc : n'importe lequel compte donc
 * comme « Titre ».
 */
function activeBlockOf(editor: Editor): BlockType | null {
  if (editor.isActive(EMAIL_EDITOR_NODE.button)) {
    return BLOCK_TYPES.button;
  }

  // Avant le paragraphe : le texte d'un élément de liste en est un.
  if (editor.isActive('orderedList')) {
    return BLOCK_TYPES.orderedList;
  }

  if (editor.isActive('bulletList')) {
    return BLOCK_TYPES.bulletList;
  }

  if (editor.isActive('heading')) {
    return BLOCK_TYPES.heading;
  }

  if (editor.isActive('paragraph')) {
    return BLOCK_TYPES.paragraph;
  }

  return null;
}

/**
 * Texte du bloc sous le curseur, sans marque ni variable : celui que prend un
 * bouton. Les retours à la ligne deviennent des espaces, le bouton tient sur
 * une ligne.
 */
function plainTextOfBlock(editor: Editor): string {
  const block = editor.state.selection.$from.parent;
  return block.content
    .textBetween(0, block.content.size, ' ', (leaf) => (leaf.type.name === 'hardBreak' ? ' ' : ''))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Change le bloc de texte sous le curseur en titre, paragraphe ou liste.
 *
 * Un élément de liste sort d'abord de sa liste pour devenir titre ou
 * paragraphe ; une liste change de sorte sans perdre ses éléments ; et un
 * titre ou un bouton passe par le paragraphe pour entrer dans une liste,
 * dont chaque élément commence par un paragraphe. Une liste voisine de même
 * sorte accueille le nouvel élément.
 */
function convertTextBlock(editor: Editor, id: string): void {
  const chain = editor.chain().focus();
  const inList = editor.isActive('listItem');

  switch (id) {
    case BLOCK_TYPES.heading.id:
      (inList ? chain.liftListItem('listItem') : chain).setHeading({ level: 2 }).run();
      return;

    case BLOCK_TYPES.bulletList.id:
      if (!editor.isActive('bulletList')) {
        (inList ? chain : chain.setParagraph()).toggleBulletList().run();
      }
      return;

    case BLOCK_TYPES.orderedList.id:
      if (!editor.isActive('orderedList')) {
        (inList ? chain : chain.setParagraph()).toggleOrderedList().run();
      }
      return;

    default:
      (inList ? chain.liftListItem('listItem') : chain).setParagraph().run();
  }
}

/**
 * Remplace le bloc sous le curseur par un bouton, et pose le curseur à la fin
 * de son texte. Un élément de liste sort d'abord de sa liste : un bouton est un
 * bloc de l'e-mail, pas un élément.
 */
function replaceBlockWithButton(editor: Editor, label: string, href: string): void {
  const chain = editor.chain().focus();
  (editor.isActive('listItem') ? chain.liftListItem('listItem') : chain)
    .command(({ tr, state }) => {
      const { $from } = state.selection;
      const from = $from.before($from.depth);
      const to = $from.after($from.depth);
      const button = state.schema.nodes[EMAIL_EDITOR_NODE.button].create({ href }, state.schema.text(label));
      tr.replaceWith(from, to, button);
      tr.setSelection(TextSelection.create(tr.doc, from + button.nodeSize - 1));
      return true;
    })
    .run();
}
