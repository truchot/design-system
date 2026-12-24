import { EMAIL_EDITOR_NODE } from '../content/EmailContentBlock';
import { Node, mergeAttributes, type Editor } from '@tiptap/core';
import type { Node as ProseMirrorNode, Slice } from '@tiptap/pm/model';
import { NodeSelection, Plugin, TextSelection } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';

/**
 * Apparence du bouton **tel qu'il part** : celle du bouton du gabarit d'envoi
 * de l'application (par défaut, celui d'Owlic), une fois le Tailwind de React Email converti en styles en
 * ligne. Le gabarit chargé dans l'éditeur n'a aucune feuille pour des classes
 * Tailwind : le bouton y était un simple lien souligné. Les valeurs du bouton
 * envoyé sont donc reprises ici, en ligne, sur la même structure : une boîte
 * centrée, l'ancre, puis son libellé.
 *
 * Le bouton du gabarit reste la référence : le test de parité qui rend le vrai
 * bouton vit dans l'application, avec son gabarit. Les couleurs et la
 * forme viennent du thème (`buttonBackground`, `buttonColor`, `buttonAlign`,
 * `buttonStyle`).
 */
const BUTTON_STYLE: Readonly<Record<string, string>> = {
  'line-height': '100%',
  'text-decoration': 'none',
  display: 'inline-block',
  'max-width': '100%',
  cursor: 'pointer',
  'text-align': 'center',
  'white-space': 'nowrap',
  'border-radius': '0.25rem',
  'font-weight': '500',
  'text-decoration-line': 'none',
  'padding-right': '16px',
  'padding-left': '16px',
  'padding-bottom': '12px',
  'padding-top': '12px',
};

function buttonBlockStyle(align: string): string {
  return `text-align:${align};margin-top:2rem;margin-bottom:2rem`;
}

/** La forme par défaut, celle du thème par-dessus, puis les couleurs du thème. */
function buttonStyle({ style, background, color }: EmailButtonOptions): string {
  return Object.entries({ ...BUTTON_STYLE, ...style, 'background-color': background, color })
    .map(([property, value]) => `${property}:${value}`)
    .join(';');
}
const BUTTON_LABEL_STYLE = 'max-width:100%;display:inline-block;line-height:120%';

function isButton(node: ProseMirrorNode): boolean {
  return node.type.name === EMAIL_EDITOR_NODE.button;
}

/**
 * Retour arrière (`backward`) ou Suppr (`forward`) au bord d'un bloc de texte,
 * quand l'un des deux blocs qui se toucheraient est un bouton.
 *
 * Deux paragraphes voisins se fusionnent. Un bouton et son voisin, non : le
 * texte du bouton entrerait dans le paragraphe sans son lien, ou le paragraphe
 * entrerait dans le bouton en perdant ses marques et ses variables. Le premier
 * appui depuis le paragraphe sélectionne donc le bouton, et le second le
 * supprime. Au bord du bouton lui-même, l'appui ne fait rien.
 *
 * Renvoie `false` hors de ce cas, et le comportement de base s'applique. Il
 * supprime une ligne vide, bouton compris, comme celle d'un paragraphe : la
 * ligne est retirée, sans que son voisin change de type.
 */
function handleButtonEdge(editor: Editor, direction: 'backward' | 'forward'): boolean {
  const { state } = editor;
  const { selection, doc } = state;

  if (!(selection instanceof TextSelection) || !selection.empty || selection.$from.depth !== 1) {
    return false;
  }

  const $cursor = selection.$from;
  const block = $cursor.parent;
  const isAtEdge = direction === 'backward' ? $cursor.parentOffset === 0 : $cursor.parentOffset === block.content.size;
  const neighbourIndex = direction === 'backward' ? $cursor.index(0) - 1 : $cursor.index(0) + 1;

  if (!isAtEdge || neighbourIndex < 0 || neighbourIndex >= doc.childCount) {
    return false;
  }

  const neighbour = doc.child(neighbourIndex);

  // Seuls deux blocs de texte se fusionnent : contre une image, un bouton garde
  // le comportement de base, celui d'un paragraphe. Une ligne vide ne mélange
  // rien, et se supprime aussi comme d'habitude.
  if (
    !neighbour.isTextblock ||
    (!isButton(block) && !isButton(neighbour)) ||
    block.content.size === 0 ||
    neighbour.content.size === 0
  ) {
    return false;
  }

  if (isButton(block)) {
    // Au bord d'un bouton qui a du texte : rien ne fusionne.
    return true;
  }

  const neighbourFrom = direction === 'backward' ? $cursor.before(1) - neighbour.nodeSize : $cursor.after(1);
  editor.view.dispatch(state.tr.setSelection(NodeSelection.create(doc, neighbourFrom)).scrollIntoView());
  return true;
}

/**
 * Entrée dans un bouton ouvre un paragraphe en dessous, et laisse le texte du
 * bouton entier : il tient sur une ligne. Couper le bouton en deux en ferait
 * deux boutons vers le même lien.
 */
function leaveButton(editor: Editor): boolean {
  const { $from, $to } = editor.state.selection;

  if ($from.depth !== 1 || !isButton($from.parent) || !$from.sameParent($to)) {
    return false;
  }

  const after = $from.after(1);
  return editor.chain().insertContentAt(after, { type: 'paragraph' }).setTextSelection(after + 1).run();
}

/**
 * Ce qui est collé dans un bouton y entre en texte simple, sur une ligne.
 *
 * Sans cela, coller un texte en gras sur tout le texte du bouton remplaçait le
 * bouton par le paragraphe collé : le bouton n'accepte pas le gras, et
 * l'éditeur prenait alors la place du bloc entier. Les lignes collées sont
 * jointes par une espace, comme Entrée ne coupe pas le bouton ; une variable
 * collée est retirée, le bouton n'en porte pas.
 */
function pasteAsButtonText(view: EditorView, slice: Slice): boolean {
  const { $from, $to } = view.state.selection;

  if ($from.depth !== 1 || !isButton($from.parent) || !$from.sameParent($to)) {
    return false;
  }

  const text = slice.content
    .textBetween(0, slice.content.size, ' ', (leaf) => (leaf.type.name === 'hardBreak' ? ' ' : ''))
    .replace(/\s+/g, ' ');
  view.dispatch(view.state.tr.insertText(text).scrollIntoView());
  return true;
}

/**
 * Bloc bouton d'un e-mail : un texte et une cible, rien d'autre.
 *
 * Le texte se tape dans le bouton, comme dans un paragraphe, mais sans marque
 * ni variable : le bouton envoyé n'en porte pas. La cible est un attribut, qui
 * se modifie depuis la barre. Le marqueur `data-email-button` distingue ce bloc
 * d'un lien ordinaire à la reconnaissance du HTML.
 *
 * Dans la rédaction, le bouton n'est **pas une ancre** : à la fin d'un lien,
 * Chrome pose le texte tapé après l'ancre, pour ne pas prolonger le lien. Ce
 * texte tombait hors du contenu du bouton, et l'éditeur l'effaçait : rien ne
 * s'écrivait en fin de bouton. Un `span` a les mêmes styles, et sa cible est
 * portée par `data-href`. L'e-mail envoyé, lui, rend une vraie ancre
 * (le bouton du gabarit).
 *
 * Le bouton porte la classe du bouton de l'e-mail (`<préfixe>-button`) : la feuille du gabarit
 * le repeint en mode sombre, dans l'éditeur comme dans la boîte de réception.
 */
export interface EmailButtonOptions {
  /** Classe du bouton dans la feuille du gabarit (`<préfixe>-button`). */
  className: string;
  /** Fond du bouton, en ligne comme dans l'e-mail envoyé. */
  background: string;
  /** Couleur du texte du bouton. */
  color: string;
  /** Place du bouton dans la carte. */
  align: 'left' | 'center' | 'right';
  /** Déclarations CSS du thème, par-dessus la forme par défaut. */
  style: Readonly<Record<string, string>>;
}

export const EmailButton = Node.create<EmailButtonOptions>({
  name: EMAIL_EDITOR_NODE.button,

  // Au-dessus des raccourcis de base de TipTap (priorité 100), pour que les
  // règles du bouton passent avant la fusion par défaut ; sous le paragraphe
  // (1000), qui doit rester le bloc par défaut du schéma.
  priority: 101,

  group: 'block',

  content: 'text*',

  marks: '',

  draggable: true,

  addOptions() {
    return { className: 'email-button', background: '#000000', color: '#ffffff', align: 'center', style: {} };
  },

  addAttributes() {
    return {
      // `href` sur un bouton collé depuis un e-mail ou d'avant ce changement,
      // `data-href` sur un bouton copié dans la rédaction.
      href: {
        default: '',
        parseHTML: (element) => element.getAttribute('href') ?? element.getAttribute('data-href') ?? '',
      },
    };
  },

  parseHTML() {
    // Priorité au-dessus de la règle des liens (`a[href]`, priorité 50 par
    // défaut) : sinon, un bouton collé depuis du HTML où il est une ancre
    // redevenait un lien dans un paragraphe.
    return [{ tag: '[data-email-button]', priority: 60 }];
  },

  renderHTML({ node }) {
    return [
      'div',
      { 'data-email-button-block': '', style: buttonBlockStyle(this.options.align) },
      [
        'span',
        mergeAttributes({
          'data-email-button': '',
          'data-href': typeof node.attrs.href === 'string' ? node.attrs.href : '',
          class: this.options.className,
          style: buttonStyle(this.options),
        }),
        ['span', { style: BUTTON_LABEL_STYLE }, 0],
      ],
    ];
  },

  addProseMirrorPlugins() {
    return [new Plugin({ props: { handlePaste: (view, _event, slice) => pasteAsButtonText(view, slice) } })];
  },

  addKeyboardShortcuts() {
    const backward = () => handleButtonEdge(this.editor, 'backward');
    const forward = () => handleButtonEdge(this.editor, 'forward');
    const leave = () => leaveButton(this.editor);

    // Les mêmes touches que les raccourcis de base de TipTap pour effacer, et
    // celles du retour à la ligne forcé, qu'un bouton n'accepte pas.
    return {
      Enter: leave,
      'Shift-Enter': leave,
      'Mod-Enter': leave,
      Backspace: backward,
      'Mod-Backspace': backward,
      'Shift-Backspace': backward,
      'Alt-Backspace': backward,
      'Ctrl-h': backward,
      Delete: forward,
      'Mod-Delete': forward,
      'Alt-Delete': forward,
      'Ctrl-d': forward,
      'Alt-d': forward,
      'Ctrl-Alt-Backspace': forward,
    };
  },
});
