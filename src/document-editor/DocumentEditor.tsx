'use client';

import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { NodeSelection } from '@tiptap/pm/state';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { BlockActions, FloatingToolbar, useCspNonce, type FloatingToolbarAnchor } from '../index';
import { DocumentEditorToolbar } from './DocumentEditorToolbar';
import { TEMPLATE_VARIABLE_NODE, TemplateVariableNode } from './extensions/TemplateVariableNode';
import { FormulaShortcut } from './extensions/FormulaShortcut';
import { FormulaComposer } from './formula/FormulaComposer';
import { CalculationCard } from './formula/CalculationCard';
import type { EditorCalculations } from './formula/editorCalculations';
import type { EditorCalculation } from './formula/editorCalculations';
import { toEditorDocument, toStoredDocument } from './templateVariableDocument';
import { PageDocument, Page, PageBreakCommands } from './extensions/PageBreak';
import { PageFooter } from './extensions/PageFooter';
import { AutoPagination } from './extensions/AutoPagination';
import { PAGE_GAP_PX, PAGE_HEIGHT_PX, PX_PER_PT } from './model/PageGeometry';
import { IMAGE_GAP } from './model/imageGeometry';
import { SignatureBlock } from './extensions/SignatureBlock';
import { ImageBlock } from './extensions/ImageBlock';
import { CustomBlockCommands, customBlockNode } from './extensions/CustomBlock';
import { DOCUMENT_EDITOR_BLOCKS, applicationBlocksOf, type DocumentBlock } from './blocks';
import { ImageEditingContext, type ImageEditing, type ReplaceVariableImage, type UploadImage } from './imageEditing';
import { FormulaCatalogContext } from './formula/formulaCatalog';
import { StyledParagraph } from './extensions/ParagraphStyle';
import { emptyPageDocument, type TiptapDocument } from './model/TemplateContent';
import type { TemplateVariableData } from './model/TemplateVariable';
import {
  defaultDocumentStyle,
  type DocumentStyleDTO,
} from './model/DocumentStyle';
import { isContentEqual } from './model/isContentEqual';



// ─── CSS generation from DocumentStyle ──────────────────

function generateEditorCSS(
  scopeClass: string,
  style: DocumentStyleDTO,
): string {
  // Le document seulement : le champ d'une formule, posé sur la page, garde son style.
  const root = `.${scopeClass} .ProseMirror:not([data-formula-field])`;
  const s = (selector: string) => `${root} ${selector}`;

  return `
    /* Le fond de l'éditeur, aussi dessiné entre deux feuilles d'une même page */
    .${scopeClass} {
      --document-desk: color-mix(in srgb, var(--background) 95%, black);
    }

    /* ProseMirror root — transparent container, pages are children */
    ${root} {
      font-family: ${style.page.fontFamily};
      font-size: ${style.typography.body.fontSize};
      line-height: ${style.typography.body.lineHeight};
      color: ${style.typography.body.color};
      max-width: ${style.page.maxWidth};
      margin: 0 auto;
      padding: 0;
      outline: none;
    }

    /* Page nodes — A4 paper simulation with flex column for footer anchoring */
    ${s('[data-type="page"]')} {
      position: relative;
      background: white;
      box-sizing: border-box;
      min-height: ${PAGE_HEIGHT_PX}px;
      padding: ${style.page.paddingY} ${style.page.paddingX};
      border-radius: 4px;
      box-shadow: 0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1);
      display: flex;
      flex-direction: column;
    }
    ${s('[data-type="page"] + [data-type="page"]')} {
      margin-top: ${PAGE_GAP_PX}px;
    }

    /* Saut de page automatique : fin de la feuille, écart, début de la suivante */
    ${s('[data-page-break="auto"]')} {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      user-select: none;
      pointer-events: none;
    }
    ${s('[data-page-sheet-end]')} {
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      box-sizing: border-box;
      background: white;
      border-radius: 0 0 4px 4px;
      box-shadow: 0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1);
      clip-path: inset(0 -4px -6px -4px);
    }
    ${s('[data-page-gap]')} {
      background: var(--document-desk);
    }
    ${s('[data-page-sheet-start]')} {
      background: white;
      border-radius: 4px 4px 0 0;
    }

    /* First element in each page: no top margin */
    ${s('[data-type="page"] > :first-child')} {
      margin-top: 0;
    }

    /* Headings */
    ${s('h1')} {
      font-size: ${style.typography.h1.fontSize};
      line-height: ${style.typography.h1.lineHeight};
      font-weight: ${style.typography.h1.fontWeight};
      color: ${style.typography.h1.color};
      margin-top: ${style.typography.h1.marginTop};
      margin-bottom: ${style.typography.h1.marginBottom};
    }
    ${s('h2')} {
      font-size: ${style.typography.h2.fontSize};
      line-height: ${style.typography.h2.lineHeight};
      font-weight: ${style.typography.h2.fontWeight};
      color: ${style.typography.h2.color};
      margin-top: ${style.typography.h2.marginTop};
      margin-bottom: ${style.typography.h2.marginBottom};
      ${style.typography.h2.borderBottom ? `border-bottom: ${style.typography.h2.borderBottom};` : ''}
      ${style.typography.h2.borderBottom ? 'padding-bottom: 12px;' : ''}
    }
    ${s('h3')} {
      font-size: ${style.typography.h3.fontSize};
      line-height: ${style.typography.h3.lineHeight};
      font-weight: ${style.typography.h3.fontWeight};
      color: ${style.typography.h3.color};
      margin-top: ${style.typography.h3.marginTop};
      margin-bottom: ${style.typography.h3.marginBottom};
    }
    ${s('h4')} {
      font-size: ${style.typography.h4.fontSize};
      line-height: ${style.typography.h4.lineHeight};
      font-weight: ${style.typography.h4.fontWeight};
      color: ${style.typography.h4.color};
      margin-top: ${style.typography.h4.marginTop};
      margin-bottom: ${style.typography.h4.marginBottom};
    }
    ${s('h5')}, ${s('h6')} {
      font-size: ${style.typography.body.fontSize};
      line-height: ${style.typography.body.lineHeight};
      font-weight: 600;
      color: ${style.typography.h4.color};
      margin-top: ${style.typography.h4.marginTop};
      margin-bottom: ${style.typography.h4.marginBottom};
    }

    /* Paragraphs */
    ${s('p')} {
      margin-top: ${style.typography.body.marginTop};
      margin-bottom: ${style.typography.body.marginBottom};
      ${style.page.tabStop ? `tab-size: ${style.page.tabStop};` : ''}
    }

    /* Paragraph styles — lead (subtitle / legal reference) */
    ${s('p[data-text-style="lead"]')} {
      font-size: ${style.typography.lead.fontSize};
      line-height: ${style.typography.lead.lineHeight};
      color: ${style.typography.lead.color};
    }

    /* Paragraph styles — small (annotation / fine print) */
    ${s('p[data-text-style="small"]')} {
      font-size: ${style.typography.small.fontSize};
      line-height: ${style.typography.small.lineHeight};
      color: ${style.typography.small.color};
    }

    /* Paragraph styles — mono (fixed-width text) */
    ${
      style.typography.mono
        ? `${s('p[data-text-style="mono"]')} {
      font-family: ${style.typography.mono.fontFamily};
      font-size: ${style.typography.mono.fontSize};
      line-height: ${style.typography.mono.lineHeight};
      color: ${style.typography.mono.color};
      margin-top: ${style.typography.mono.marginTop};
    }`
        : ''
    }

    /* Horizontal rules (separator) */
    ${s('hr')} {
      border: none;
      border-top: 1px solid ${style.colors.border};
      margin: 20px 0;
    }

    /* Bold text weight matches the font's bold variant (600) */
    ${s('strong')} {
      font-weight: 600;
    }

    /* Lists — match PDF rendering exactly.
       PDF draws U+2022 (•) at indent (20pt), text at indent+12pt (32pt).
       We use ::before for precise control instead of list-style. */
    ${s('ul')}, ${s('ol')} {
      list-style: none;
      padding: ${style.list.itemGap} 0 0 0;
      margin-top: ${style.list.marginY};
      margin-bottom: ${style.list.marginY};
    }
    ${s('ol')} {
      counter-reset: ol-counter;
    }
    ${s('li')} {
      position: relative;
      padding-left: calc(${style.list.indent} + 16px);
    }
    /* Pas « li + li » : un saut de page automatique peut se glisser entre deux éléments */
    ${s('li:not(:first-child)')} {
      margin-top: ${style.list.itemGap};
    }
    ${s('li p')} {
      margin-top: 0;
      margin-bottom: 0;
    }
    ${s('ul > li::before')} {
      content: '\\2022';
      position: absolute;
      left: ${style.list.indent};
      top: 0;
      color: ${style.typography.body.color};
      font-size: ${style.typography.body.fontSize};
      line-height: ${style.typography.body.lineHeight};
    }
    ${s('ol > li')} {
      counter-increment: ol-counter;
    }
    ${s('ol > li::before')} {
      content: counter(ol-counter) '.';
      position: absolute;
      left: ${style.list.indent};
      top: 0;
      color: ${style.typography.body.color};
      font-size: ${style.typography.body.fontSize};
      line-height: ${style.typography.body.lineHeight};
    }

    /* Placeholder text */
    ${s('.is-empty::before')} {
      color: ${style.colors.muted};
    }

    /* Page footer node — anchored at bottom via margin-top: auto */
    ${s('[data-type="page-footer"]')} {
      margin-top: auto;
    }
    ${s('[data-type="page-footer"]')}, ${s('[data-page-footer-copy]')} {
      position: relative;
      padding-right: 60px;
    }
    ${s('[data-type="page-footer"] p')}, ${s('[data-page-footer-copy] p')} {
      margin: 0;
      font-size: ${style.typography.footer.fontSize};
      line-height: ${style.typography.footer.lineHeight};
      color: ${style.typography.footer.color};
    }
    /* Page number — bottom right of footer (uses "small" typography like PDF),
       counted with the automatic breaks (see AutoPagination) */
    ${s('[data-type="page-footer"]::after')}, ${s('[data-page-footer-copy]::after')} {
      content: attr(data-page-number);
      position: absolute;
      right: 0;
      bottom: 0;
      font-size: ${style.typography.small.fontSize};
      line-height: ${style.typography.small.lineHeight};
      color: ${style.colors.muted};
      pointer-events: none;
    }

    /* Bloc Image : il épouse l'image, sa sélection l'entoure, pas toute la largeur de la page */
    ${s('[data-type="image"]')} {
      width: fit-content;
      max-width: 100%;
    }
    ${s('.image-block-frame')} {
      position: relative;
      display: block;
    }
    /*
     * Une image à droite partage sa ligne avec le seul bloc qui la suit. La page
     * est une colonne flex (pied de page en bas), où un flottant ne marche pas :
     * l'image se pose à droite sans prendre de hauteur, et le bloc suivant lui
     * laisse sa largeur et au moins sa hauteur (mesurées par la vue de l'image),
     * son texte centré sur la hauteur de la ligne, comme le PDF.
     */
    ${s('[data-image-align="right"]')} {
      height: 0;
      position: relative;
      z-index: 1;
    }
    ${s('[data-image-align="right"] [data-type="image"]')} {
      margin-left: auto;
    }
    ${s('[data-image-align="right"] + *')} {
      margin-top: 0;
      padding-right: var(--image-beside-width, 0px);
      min-height: var(--image-beside-height, auto);
      display: flex;
      flex-direction: column;
      justify-content: center;
      box-sizing: border-box;
      margin-bottom: ${IMAGE_GAP * PX_PER_PT}px;
    }
    /* Comme Figma : survol = contour fin, sélection = cadre fin collé à l'image, sans arrondi */
    ${s('[data-type="image"]:hover .image-block-frame')} {
      outline: 1px solid var(--ring, #6366f1);
    }
    ${s('.ProseMirror-selectednode > [data-type="image"]')} {
      outline: 1px solid var(--ring, #6366f1);
      outline-offset: 0;
    }
    /* Une poignée carrée à chaque coin, centrée sur le coin ; glisser redimensionne, proportions gardées */
    ${s('.image-block-handle')} {
      position: absolute;
      width: 8px;
      height: 8px;
      padding: 0;
      border: 1px solid var(--ring, #6366f1);
      border-radius: 1px;
      background: white;
      touch-action: none;
      z-index: 1;
    }
    ${s('.image-block-handle.is-top')} { top: -4px; }
    ${s('.image-block-handle.is-bottom')} { bottom: -4px; }
    ${s('.image-block-handle.is-left')} { left: -4px; }
    ${s('.image-block-handle.is-right')} { right: -4px; }
    ${s('.image-block-handle.is-top.is-left')}, ${s('.image-block-handle.is-bottom.is-right')} { cursor: nwse-resize; }
    ${s('.image-block-handle.is-top.is-right')}, ${s('.image-block-handle.is-bottom.is-left')} { cursor: nesw-resize; }
    /* Zone de prise plus large que le carré, surtout au doigt */
    ${s('.image-block-handle')}::before {
      content: '';
      position: absolute;
      inset: -8px;
    }
    @media (pointer: coarse) {
      ${s('.image-block-handle')} { width: 12px; height: 12px; }
      ${s('.image-block-handle.is-top')} { top: -6px; }
      ${s('.image-block-handle.is-bottom')} { bottom: -6px; }
      ${s('.image-block-handle.is-left')} { left: -6px; }
      ${s('.image-block-handle.is-right')} { right: -6px; }
      ${s('.image-block-handle')}::before { inset: -14px; }
    }
    /* La taille sous le calque, comme Figma : pastille pleine, chiffres tabulaires */
    ${s('.image-block-size')} {
      position: absolute;
      top: calc(100% + 8px);
      left: 50%;
      transform: translateX(-50%);
      padding: 1px 4px;
      border-radius: 2px;
      background: var(--ring, #6366f1);
      color: white;
      font: 500 11px/16px var(--font-sans, system-ui), sans-serif;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      pointer-events: none;
      user-select: none;
    }
    /* L'exemple montré tant que la variable n'a pas d'image */
    ${s('.image-block-example')} {
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px dashed var(--border, #d1d5db);
      border-radius: 4px;
      color: var(--muted-foreground, #6b7280);
      font-size: 12px;
      user-select: none;
    }
    /* Bloc vide : choisir une image */
    ${s('.image-block-empty')} {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 16px;
      border: 1px dashed var(--border, #d1d5db);
      border-radius: 8px;
      user-select: none;
    }
    ${s('.image-block-empty-title')} {
      margin: 0;
      font-size: 13px;
      color: var(--muted-foreground, #6b7280);
    }
    ${s('.image-block-empty-choices')} {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    /* Signature block */
    ${s('.signature-block')} {
      background: ${style.colors.background};
      border-radius: 8px;
      padding: 32px;
      margin-top: 24px;
    }
    ${s('.signature-title')} {
      text-align: center;
      margin-bottom: 24px;
    }
    ${s('.signature-title-line')} {
      display: block;
      font-weight: 600;
      font-size: 20px;
      color: ${style.colors.title};
    }
    ${s('.signature-columns')} {
      display: flex;
      gap: 32px;
    }
    ${s('.signature-party')} {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    ${s('.signature-label')} {
      display: block;
      font-weight: 600;
      font-size: 12px;
      color: ${style.colors.title};
    }
    ${s('.signature-subtitle')} {
      display: block;
      font-size: 11px;
      color: ${style.colors.muted};
      margin-top: 2px;
    }
    ${s('.signature-box')} {
      height: 80px;
      width: 100%;
      border: 1px solid ${style.colors.border};
      border-radius: 4px;
      margin-top: 12px;
    }
    ${s('.signature-editable')} {
      outline: none;
      border-radius: 2px;
      padding: 1px 4px;
      transition: background 0.15s;
      cursor: text;
    }
    ${s('.signature-editable:hover')} {
      background: rgba(0, 0, 0, 0.04);
    }
    ${s('.signature-editable:focus')} {
      background: rgba(0, 0, 0, 0.04);
      outline: 2px solid ${style.colors.border};
      outline-offset: 1px;
    }
    ${s('[data-type="signature-block"].ProseMirror-selectednode .signature-block')} {
      outline: 2px solid var(--info);
      outline-offset: 2px;
      border-radius: 8px;
    }
  `;
}

// ─── Component ──────────────────────────────────────────

export interface DocumentEditorProps {
  content: TiptapDocument | null;
  onUpdate: (content: TiptapDocument) => void;
  editable?: boolean;
  documentStyle?: DocumentStyleDTO;
  variables?: TemplateVariableData[];
  onInsertVariable?: (key: string) => void;
  /** Les calculs enregistrés et leur catalogue : avec eux, l'éditeur propose « Formule » (ou « = ») et la carte d'une pastille de calcul. */
  calculations?: EditorCalculations;
  /** Adresse de l'image de chaque variable image (`kind: 'image'`) : `null` aucune, absente tant qu'elle n'est pas connue. */
  imageValues?: Readonly<Record<string, string | null | undefined>>;
  /** Remplace l'image d'une variable image depuis un bloc Image ; absent, le menu « Modifier l’image » ne propose pas de la remplacer. */
  onReplaceVariableImage?: ReplaceVariableImage;
  /** Dépose un fichier pour un bloc Image ; absent, « Déposer une image » n'est pas proposé. */
  onUploadImage?: UploadImage;
  /** La variable image que devient un ancien bloc logo (`organizationLogo`) d'un document enregistré avant le bloc Image. */
  logoVariable?: string;
  /** Texte d'attente d'une page vide. */
  placeholder?: string;
  /** Texte d'attente du pied de page. */
  footerPlaceholder?: string;
  /** Classe de la boîte de l'éditeur ; sa hauteur par défaut remplit l'écran sous un en-tête. */
  className?: string;
  /**
   * Les blocs que le modèle peut contenir, dans l'ordre du menu des types de
   * bloc : ceux de l'éditeur, par leur nom (`'paragraph'`, `'headings'`,
   * `'image'`…), et ceux de l'application (un tableau qu'elle remplit à
   * l'impression, par exemple), qu'elle décrit et dessine. Absent : tous les
   * blocs de l'éditeur (`DOCUMENT_EDITOR_BLOCKS`). Lus au montage : la liste
   * ne change pas ensuite.
   */
  blocks?: readonly DocumentBlock[];
}

/** La saisie de formule ouverte : un nouveau calcul, ou celui que l'on modifie. */
type ComposerState = { editing: EditorCalculation | null };

/** Délai avant de fermer la carte d'une pastille, le temps d'y amener la souris. */
const CARD_CLOSE_DELAY_MS = 200;

const emptyPageDoc = emptyPageDocument;

export function DocumentEditor({
  content,
  onUpdate,
  editable = true,
  documentStyle = defaultDocumentStyle,
  variables,
  onInsertVariable,
  calculations,
  imageValues,
  onReplaceVariableImage,
  onUploadImage,
  logoVariable,
  placeholder = 'Commencez \u00e0 r\u00e9diger votre document...',
  footerPlaceholder = 'Pied de page \u2014 coordonn\u00e9es, mentions l\u00e9gales...',
  className = 'h-[calc(100vh-10rem)]',
  blocks,
}: DocumentEditorProps) {
  // Lus au montage, comme les extensions de l'éditeur.
  const [menuBlocks] = useState(() => blocks ?? DOCUMENT_EDITOR_BLOCKS);
  const [appBlocks] = useState(() => applicationBlocksOf(menuBlocks));
  const uid = useId();
  const scopeClass = `doc-editor-${uid.replace(/:/g, '')}`;
  const editorCSS = useMemo(() => generateEditorCSS(scopeClass, documentStyle), [scopeClass, documentStyle]);
  const documentOptions = useMemo(() => ({ logoVariable }), [logoVariable]);

  // Stable ref for onUpdate to avoid Tiptap listener re-attachment on every render
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  // Read by the variable pills on every render: the list can change after mount.
  const variablesRef = useRef<readonly TemplateVariableData[]>(variables ?? []);
  variablesRef.current = variables ?? [];

  const placeholderRef = useRef(placeholder);
  placeholderRef.current = placeholder;
  const footerPlaceholderRef = useRef(footerPlaceholder);
  footerPlaceholderRef.current = footerPlaceholder;

  const calculationsRef = useRef(calculations);
  calculationsRef.current = calculations;
  const [composer, setComposer] = useState<ComposerState | null>(null);
  const openFormulaRef = useRef(() => setComposer({ editing: null }));

  const editor = useEditor({
    immediatelyRender: false,
    // Tiptap's default runtime CSS injection (`injectCSS: true`) builds its
    // <style> tag with NO nonce unless the `injectNonce` option is supplied,
    // so production's nonce-only `style-src-elem` CSP blocks it outright
    // (observed as a "Refused to apply inline style" whose stack
    // is `injectCSS -> createView -> mount`). Passing `injectNonce` would fix
    // it, but only for as long as the nonce stays reachable at editor-
    // construction time; importing the same base styles statically is
    // immune by construction, since Next's build-time CSS pipeline emits
    // them as a regular stylesheet it nonces itself.
    injectCSS: false,
    extensions: [
      PageDocument,
      StarterKit.configure({ document: false, paragraph: false }),
      StyledParagraph,
      Page,
      PageBreakCommands,
      PageFooter,
      AutoPagination,
      SignatureBlock,
      ImageBlock,
      CustomBlockCommands,
      ...appBlocks.map(customBlockNode),
      // Les blocs d'un modèle sont les enfants d'une page ou de son pied de
      // page : ils se déplacent, se dupliquent et se suppriment là, sans en sortir.
      BlockActions.configure({ containers: ['page', 'pageFooter'] }),
      TemplateVariableNode.configure({ getVariables: () => variablesRef.current }),
      FormulaShortcut.configure({
        canOpen: () => calculationsRef.current !== undefined,
        onOpen: () => openFormulaRef.current(),
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'pageFooter') {
            return footerPlaceholderRef.current;
          }
          return placeholderRef.current;
        },
        includeChildren: true,
      }),
    ],
    content: toEditorDocument(content ?? emptyPageDoc, documentOptions),
    editable,
    // Les feuilles s'impriment en clair : elles restent claires en mode sombre,
    // et ce qu'elles contiennent (pastilles de variable…) aussi. La barre
    // d'outils, hors du document, suit le mode de l'application.
    editorProps: { attributes: { class: 'light' } },
    onUpdate: ({ editor: ed }) => {
      onUpdateRef.current(toStoredDocument(ed.getJSON() as TiptapDocument));
    },
  });

  useEffect(() => {
    if (editor && content) {
      if (!isContentEqual(toStoredDocument(editor.getJSON() as TiptapDocument), content)) {
        editor.commands.setContent(toEditorDocument(content, documentOptions));
      }
    }
  }, [editor, content, documentOptions]);

  // The generated page-simulation CSS is injected here rather than rendered
  // as JSX `<style nonce={...}>`.
  //
  // Note for future readers: the JSX form was NOT broken. It was changed while
  // fixing a CSP incident on the belief that CSP only honors the `.nonce` IDL
  // property and ignores the `nonce` attribute React sets. That belief is
  // false — measured in Chrome under a header-delivered nonce-only
  // `style-src-elem`, both forms are accepted; what a nonce cannot survive is
  // being set AFTER the element is already in the document. The real #216
  // culprit was Tiptap's own injection, which carried no nonce at all (see
  // `injectCSS: false` above).
  //
  // This form is kept because it is the one that shipped and it makes the
  // ordering guarantee explicit and local — the nonce is set before the
  // element is ever appended. Reverting to JSX would be equally correct.
  //
  // The nonce comes from `useCspNonce()`: the one of the page's first load,
  // the only one its CSP accepts. The layout is re-read with a fresh nonce on
  // every refresh or revalidating action; a <style> carrying that fresh nonce
  // was refused, and the template lost its A4 sheet, titles and bullets.
  const nonce = useCspNonce();
  useEffect(() => {
    const styleEl = document.createElement('style');
    if (nonce) {
      styleEl.nonce = nonce;
    }
    styleEl.textContent = editorCSS;
    document.head.appendChild(styleEl);

    return () => {
      document.head.removeChild(styleEl);
    };
  }, [editorCSS, nonce]);

  // Une pastille se dessine avec le libellé connu à ce moment-là : quand les
  // libellés changent (calculs chargés après l'ouverture, calcul renommé), on
  // redessine les pastilles, sans toucher au texte enregistré.
  const labelsSignature = (variables ?? []).map((variable) => `${variable.key}=${variable.label}`).join('|');
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const { tr } = editor.state;
    editor.state.doc.descendants((node, position) => {
      if (node.type.name === TEMPLATE_VARIABLE_NODE) {
        tr.setNodeMarkup(position, undefined, { ...node.attrs, revision: Number(node.attrs.revision ?? 0) + 1 });
      }
    });
    if (tr.docChanged) editor.view.dispatch(tr.setMeta('addToHistory', false).setMeta('preventUpdate', true));
  }, [editor, labelsSignature]);

  // Les variables image et ce que l'application sait en faire, pour les blocs Image et leur barre.
  const imageEditing = useMemo<ImageEditing>(
    () => ({
      variables: (variables ?? [])
        .filter((variable) => variable.kind === 'image')
        .map((variable) => ({ key: variable.key, label: variable.label, url: imageValues?.[variable.key] })),
      uploadImage: onUploadImage,
      replaceVariableImage: onReplaceVariableImage,
    }),
    [variables, imageValues, onUploadImage, onReplaceVariableImage],
  );
  const textVariables = useMemo(() => variables?.filter((variable) => variable.kind !== 'image'), [variables]);

  const surfaceRef = useRef<HTMLDivElement>(null);
  const blockAnchor = useSelectedBlockAnchor(editor, surfaceRef);
  const pointed = usePointedCalculation(editor, surfaceRef, calculations?.saved ?? []);

  const submitFormula = useCallback(
    async (input: { name: string; source: string }): Promise<string | null> => {
      const current = calculationsRef.current;
      if (!editor || !current || !composer) return null;
      const outcome = composer.editing
        ? await current.update({ calculationId: composer.editing.id, ...input })
        : await current.save(input);
      if (!outcome.ok) return outcome.message;
      if (!composer.editing) {
        const { key, name } = outcome.calculation;
        // Le libellé de la pastille, avant même que la page ne recharge la liste.
        if (!variablesRef.current.some((variable) => variable.key === key)) {
          variablesRef.current = [...variablesRef.current, { key, label: name }];
        }
        editor.chain().focus().insertContent({ type: TEMPLATE_VARIABLE_NODE, attrs: { key } }).run();
      }
      setComposer(null);
      return null;
    },
    [editor, composer],
  );

  const handleInsertVariable = useCallback((key: string) => {
    if (editor) {
      editor.chain().focus().insertContent({ type: TEMPLATE_VARIABLE_NODE, attrs: { key } }).run();
    }
  }, [editor]);

  return (
    <div className={`flex flex-col ${className} ${scopeClass}`}>
      {/* CSS scoped via unique class — values derived from the static document style, no
          user input. Injected imperatively into <head> via the effect above
          rather than rendered here as JSX (see that effect for why). */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--document-desk)] p-6">
        {/* The formatting toolbar floats over the block being written, in the
            same coordinates as the pages: it scrolls with them. */}
        <div ref={surfaceRef} data-document-surface className="relative">
          <ImageEditingContext.Provider value={imageEditing}>
            <EditorContent editor={editor} />
            {editable && blockAnchor !== null && (
              <FloatingToolbar anchor={blockAnchor}>
                <DocumentEditorToolbar
                  editor={editor}
                  variables={textVariables}
                  onInsertVariable={onInsertVariable ?? handleInsertVariable}
                  onOpenFormula={calculations ? () => setComposer({ editing: null }) : undefined}
                  blocks={menuBlocks}
                />
              </FloatingToolbar>
            )}
          </ImageEditingContext.Provider>
          {calculations && composer && (
            <FormulaCatalogContext.Provider value={calculations.catalog}>
            <FormulaComposer
              key={composer.editing?.id ?? 'new'}
              editing={composer.editing ?? undefined}
              position={
                blockAnchor ? { top: blockAnchor.top + blockAnchor.height + 12, left: blockAnchor.left } : { top: 0, left: 0 }
              }
              onSubmit={submitFormula}
              namePlaceholder={calculations.namePlaceholder}
              onClose={() => {
                setComposer(null);
                editor?.commands.focus();
              }}
            />
            </FormulaCatalogContext.Provider>
          )}
          {calculations && pointed.calculation && pointed.position && !composer && (
            <FormulaCatalogContext.Provider value={calculations.catalog}>
            <CalculationCard
              calculation={pointed.calculation}
              position={pointed.position}
              onPointerEnter={pointed.hold}
              onPointerLeave={pointed.release}
              onEdit={() => {
                const editing = pointed.calculation;
                pointed.dismiss();
                if (editing) setComposer({ editing });
              }}
            />
            </FormulaCatalogContext.Provider>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Floating toolbar anchor ────────────────────────────

/**
 * Rectangle of the block holding the caret, relative to `surfaceRef`, or
 * `null` until the author first enters the document.
 *
 * The block is the child of the page (paragraph, heading, list, footer) or
 * the selected node (signature block). The author enters the document by
 * focusing it or placing the caret. Once entered, the toolbar stays: going
 * by focus would hide it on the first click on one of its own commands, which
 * takes focus away from the editor before the click lands.
 */
function useSelectedBlockAnchor(
  editor: Editor | null,
  surfaceRef: React.RefObject<HTMLDivElement | null>,
): FloatingToolbarAnchor | null {
  const [anchor, setAnchor] = useState<FloatingToolbarAnchor | null>(null);

  useEffect(() => {
    if (!editor) return;
    let hasEntered = false;

    const report = () => {
      const surface = surfaceRef.current;
      if (editor.isDestroyed || !hasEntered || !surface) {
        setAnchor(null);
        return;
      }

      const { selection } = editor.state;
      const resolved = selection.$from;
      const position =
        resolved.depth >= 2 ? resolved.before(2) : selection instanceof NodeSelection ? selection.from : null;
      const node = position === null ? null : editor.view.nodeDOM(position);
      if (!(node instanceof HTMLElement)) {
        setAnchor(null);
        return;
      }

      const block = node.getBoundingClientRect();
      const origin = surface.getBoundingClientRect();
      const next = {
        top: block.top - origin.top,
        left: block.left - origin.left,
        width: block.width,
        height: block.height,
      };
      setAnchor((previous) =>
        previous !== null &&
        previous.top === next.top &&
        previous.left === next.left &&
        previous.width === next.width &&
        previous.height === next.height
          ? previous
          : next,
      );
    };

    const onFocus = () => {
      hasEntered = true;
      report();
    };

    // Placing the caret enters the document too: focus only lands a frame
    // after Tiptap's `focus()` command, the selection right away.
    const onTransaction = ({ transaction }: { transaction: { selectionSet: boolean } }) => {
      if (transaction.selectionSet) hasEntered = true;
      report();
    };

    editor.on('transaction', onTransaction);
    editor.on('focus', onFocus);
    window.addEventListener('resize', report);
    return () => {
      editor.off('transaction', onTransaction);
      editor.off('focus', onFocus);
      window.removeEventListener('resize', report);
    };
  }, [editor, surfaceRef]);

  return anchor;
}

// ─── Card of a calculation pill ─────────────────────────

interface PointedCalculation {
  calculation: EditorCalculation | null;
  position: { top: number; left: number } | null;
  /** La souris entre dans la carte : elle reste ouverte. */
  hold(): void;
  /** La souris quitte la carte : elle se ferme bientôt. */
  release(): void;
  dismiss(): void;
}

/**
 * La pastille d'un calcul enregistré que l'on survole (ou touche) et où
 * poser sa carte, juste dessous, dans le repère de `surfaceRef`.
 */
function usePointedCalculation(
  editor: Editor | null,
  surfaceRef: React.RefObject<HTMLDivElement | null>,
  saved: readonly EditorCalculation[],
): PointedCalculation {
  const [pointed, setPointed] = useState<{ key: string; top: number; left: number } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedRef = useRef(saved);
  savedRef.current = saved;

  const hold = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);
  const release = useCallback(() => {
    hold();
    closeTimer.current = setTimeout(() => setPointed(null), CARD_CLOSE_DELAY_MS);
  }, [hold]);
  const dismiss = useCallback(() => {
    hold();
    setPointed(null);
  }, [hold]);

  useEffect(() => {
    if (!editor) return;
    const dom = editor.view.dom;
    const point = (event: Event) => {
      const pill = event.target instanceof Element ? event.target.closest('[data-template-variable]') : null;
      const key = pill?.getAttribute('data-template-variable') ?? '';
      const surface = surfaceRef.current;
      if (!pill || !surface || !savedRef.current.some((calculation) => calculation.key === key)) return;
      hold();
      const rect = pill.getBoundingClientRect();
      const origin = surface.getBoundingClientRect();
      setPointed({ key, top: rect.bottom - origin.top + 6, left: rect.left - origin.left });
    };
    const leave = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('[data-template-variable]')) release();
    };
    dom.addEventListener('mouseover', point);
    dom.addEventListener('click', point);
    dom.addEventListener('mouseout', leave);
    return () => {
      dom.removeEventListener('mouseover', point);
      dom.removeEventListener('click', point);
      dom.removeEventListener('mouseout', leave);
      hold();
    };
  }, [editor, surfaceRef, hold, release]);

  const calculation = pointed ? (saved.find((candidate) => candidate.key === pointed.key) ?? null) : null;
  return {
    calculation,
    position: pointed ? { top: pointed.top, left: pointed.left } : null,
    hold,
    release,
    dismiss,
  };
}
