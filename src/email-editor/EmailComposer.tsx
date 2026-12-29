'use client';

import * as React from 'react';
import type { EmailTiptapDocument } from './content/EmailContent';
import { EMAIL_CONTENT_TYPOGRAPHY, EMAIL_LIST_LAYOUT } from './content';
import { Editor, type Extensions } from '@tiptap/core';
import { NodeSelection } from '@tiptap/pm/state';
import {
  DEFAULT_EMAIL_TEMPLATE_THEME,
  emailTemplateClasses,
  type EmailTemplateTheme,
} from './emailTemplateTheme';
import { useEmailTemplateTheme } from './EmailTemplateThemeProvider';
import { EMAIL_BODY_PLACEHOLDER } from './emailEditorExtensions';
import { EmailBlockSkinsExtension, readEmailBlockSkins } from './extensions/EmailBlockSkins';

export interface EmailBlockRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface EmailComposerProps {
  /** Route d'aperçu servie en document séparé : le gabarit réel de l'e-mail. */
  previewUrl: string;
  /** Schéma de l'éditeur, construit par `createEmailEditorExtensions`. */
  extensions: Extensions;
  /** Document reconstruit depuis les blocs enregistrés. */
  content: EmailTiptapDocument;
  /** Appelé à chaque frappe, avec le document courant. */
  onUpdate: (document: unknown) => void;
  /** Remonte l'instance à la barre d'outils, qui vit dans la page parente. */
  onEditorChange: (editor: Editor | null) => void;
  /**
   * Position du bloc sélectionné, **en coordonnées du document du gabarit**, ou
   * `null` quand rien n'est sélectionné. La page s'en sert pour poser la barre
   * d'outils au-dessus du bloc, à la manière de Gutenberg.
   *
   * L'iframe ne défile jamais — sa hauteur suit son contenu — donc ces
   * coordonnées valent aussi bien dans le repère de l'iframe posée dans la page.
   */
  onBlockRect: (rect: EmailBlockRect | null) => void;
  /**
   * Change de valeur après chaque enregistrement : l'iframe est alors rechargée
   * et rend de nouveau l'e-mail **réel**, styles en ligne compris.
   */
  reloadToken: number;
  /** Le contrat avec le gabarit d'envoi. Celui du provider s'il est absent. */
  theme?: EmailTemplateTheme;
}

/**
 * Feuille injectée **dans le document du gabarit**, pour la durée de la rédaction.
 *
 * Le gabarit est rendu par React Email, qui met la mise en forme **en ligne** au
 * moment du rendu : le contenu tapé pendant la session, lui, n'est pas repassé
 * par ce rendu et arriverait sans style. Ces quelques règles lui donnent
 * l'apparence de l'e-mail en attendant l'enregistrement, qui recharge l'iframe
 * et montre le rendu réel.
 *
 * C'est un `<style>` injecté à l'exécution, ce qui serait refusé dans le
 * document de l'application — mais ce document-ci a sa propre politique,
 * `style-src 'unsafe-inline'`, que la route d'aperçu doit poser. Rien n'est
 * injecté côté application.
 */
/** Une règle de la feuille, avec la typographie que `ContentEmail` pose en ligne. */
function typographyRule(selector: string, typography: Record<'fontSize' | 'lineHeight' | 'marginTop' | 'marginBottom', string>, extra = ''): string {
  const { fontSize, lineHeight, marginTop, marginBottom } = typography;
  return `${selector} { margin: ${marginTop} 0 ${marginBottom}; font-size: ${fontSize}; line-height: ${lineHeight};${extra} }`;
}

const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((tag) => `.ProseMirror ${tag}`).join(', ');

/** La mise en forme des blocs, pour un gabarit qui ne donne pas leur habillage. */
const DEFAULT_BLOCK_STYLES = `
  ${typographyRule('.ProseMirror p', EMAIL_CONTENT_TYPOGRAPHY.paragraph)}
  ${typographyRule(HEADINGS, EMAIL_CONTENT_TYPOGRAPHY.heading, ' font-weight: 700;')}
  /* Une liste a le texte et les marges du paragraphe, comme dans l'e-mail
     envoyé ; le paragraphe de chaque élément n'ajoute pas les siennes. */
  ${typographyRule('.ProseMirror ul, .ProseMirror ol', EMAIL_CONTENT_TYPOGRAPHY.paragraph, ` padding-left: ${EMAIL_LIST_LAYOUT.paddingLeft};`)}
  .ProseMirror li { margin: 0 0 ${EMAIL_LIST_LAYOUT.itemGap}; }
  .ProseMirror img { max-width: 100%; height: auto; display: block; margin: 16px 0; }`;

export function composerStyles(
  theme: EmailTemplateTheme = DEFAULT_EMAIL_TEMPLATE_THEME,
  { skinned = false }: { /** Le gabarit donne l'habillage des blocs : la feuille ne le redit pas. */ skinned?: boolean } = {},
): string {
  const classes = emailTemplateClasses(theme);
  const accent = theme.accentColor;
  return `
  /* La surface occupe toute la carte et garde une hauteur franche même vide :
     sans cela, la zone où cliquer se réduit à la hauteur du texte déjà écrit. */
  .${classes.card} > tbody > tr > td { cursor: text; }
  .ProseMirror { outline: none; white-space: pre-wrap; min-height: 360px; }
  ${skinned ? '' : DEFAULT_BLOCK_STYLES}
  .ProseMirror li > p { margin: 0; }
  .ProseMirror a, .ProseMirror .${classes.link} { color: ${accent}; text-decoration: underline; }
  /* Un bouton ou une image sélectionné en entier : le contour dit lequel la
     barre modifie, ou lequel le prochain retour arrière supprime. Sur le bouton
     et non sur son bloc, qui occupe toute la largeur de la carte. */
  .ProseMirror .ProseMirror-selectednode [data-email-button],
  .ProseMirror img.ProseMirror-selectednode { outline: 2px solid ${accent}; outline-offset: 2px; }
  /* Le texte du bouton se tape dans le bouton : le curseur le dit, au lieu de
     la main du bouton envoyé, que le style en ligne lui donne. */
  .ProseMirror [data-email-button] { cursor: text !important; }
  /* Un bouton vidé reste en place, comme une ligne vide ; l'invite dit ce qu'on
     y tape. Elle prend la couleur du texte du bouton, donc aussi en mode sombre. */
  .ProseMirror [data-email-button-block].is-empty [data-email-button] > span::before,
  .ProseMirror .is-empty [data-email-button] [data-email-block-text]::before,
  .ProseMirror .is-empty [data-email-button][data-email-block-text]::before {
    content: 'Texte du bouton'; opacity: 0.6; pointer-events: none;
  }
  /* Quand un paragraphe finit par un nœud en ligne (une pastille, un saut de
     ligne), ProseMirror y ajoute une image vide pour y garder le curseur. La
     règle des images ci-dessus en ferait un bloc à marges, soit un grand blanc
     sous la ligne. Règle de la feuille de base de TipTap, non injectée ici. */
  .ProseMirror img.ProseMirror-separator {
    display: inline !important; border: none !important; margin: 0 !important;
    width: 0 !important; height: 0 !important;
  }
  /* Pastille d'une variable : lisible comme un emplacement, distincte du texte.
     Aucun poids imposé : elle prend celui du texte autour, grasse seulement
     dans un passage en gras, comme la valeur une fois l'e-mail envoyé.
     Mêmes valeurs que \`variablePillClassName\` (design system), qui
     pastille les variables dans la page : les deux sont à changer ensemble. */
  .ProseMirror .${classes.variable} {
    background: ${theme.variableBackground}; color: ${accent}; border-radius: 4px;
    padding: 1px 6px; white-space: nowrap;
  }
  /* En mode sombre, le gabarit passe tout texte de la carte en blanc, avec
     !important, sans toucher au fond : la pastille devenait blanc sur clair.
     Elle garde ses couleurs, comme le bouton reste clair sur le fond sombre. */
  @media (prefers-color-scheme: dark) {
    table.${classes.card} .ProseMirror .${classes.variable} { color: ${accent} !important; }
  }
  .ProseMirror p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left; height: 0; pointer-events: none; color: #9ca3af;
  }
  /* Le même texte d'invite, quand l'habillage entoure le paragraphe. */
  .ProseMirror > .is-editor-empty:first-child:not(p) p[data-email-block-text]::before {
    content: "${EMAIL_BODY_PLACEHOLDER}";
    float: left; height: 0; pointer-events: none; color: #9ca3af;
  }
`;
}

/**
 * Rédaction **dans le gabarit réel de l'e-mail**.
 *
 * Le gabarit n'est pas répliqué : il est chargé tel qu'il partira, depuis la
 * route d'aperçu, dans une `iframe`. Le **corps** y est éditable, monté dans le
 * conteneur intérieur du gabarit (`.<préfixe>-card`, voir `EmailTemplateTheme`) ; l'objet se saisit au-dessus,
 * dans la page, et n'apparaît pas dans l'e-mail — il en est indépendant.
 *
 * Le document du gabarit porte `script-src 'none'` : **aucun script ne s'y
 * exécute**, et cette protection est conservée telle quelle. L'éditeur n'y est
 * pas injecté — il tourne dans la page parente et pilote les nœuds de l'iframe,
 * ce que la même origine autorise et que la politique de l'iframe ne régit pas.
 */
export function EmailComposer({
  previewUrl,
  extensions,
  content,
  onUpdate,
  onEditorChange,
  onBlockRect,
  reloadToken,
  theme: themeProp,
}: EmailComposerProps) {
  const providedTheme = useEmailTemplateTheme();
  const theme = themeProp ?? providedTheme;
  const themeRef = React.useRef(theme);
  themeRef.current = theme;
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = React.useState(720);
  const [isUnreadable, setIsUnreadable] = React.useState(false);

  // Références plutôt qu'état : ces fonctions changent à chaque rendu du parent,
  // et les relire au moment de l'appel évite de remonter l'éditeur à chaque frappe.
  const onUpdateRef = React.useRef(onUpdate);
  onUpdateRef.current = onUpdate;
  const onEditorChangeRef = React.useRef(onEditorChange);
  onEditorChangeRef.current = onEditorChange;
  const onBlockRectRef = React.useRef(onBlockRect);
  onBlockRectRef.current = onBlockRect;
  const contentRef = React.useRef(content);
  contentRef.current = content;
  // Le schéma est lu au montage de l'éditeur, comme le contenu : le changer en
  // cours de rédaction n'a pas de sens, et le relire évite un remontage.
  const extensionsRef = React.useRef(extensions);
  extensionsRef.current = extensions;

  const attach = React.useCallback(() => {
    const frameDocument = frameRef.current?.contentDocument;
    if (!frameDocument) {
      return undefined;
    }

    // Un gabarit qui donne l'habillage de ses blocs dit aussi où écrire ; sinon,
    // la première cellule de sa carte.
    const found = readEmailBlockSkins(frameDocument);
    const card = frameDocument.querySelector(`.${emailTemplateClasses(themeRef.current).card}`);
    const cell = found?.zone ?? card?.querySelector('td');
    if (!cell) {
      // Le gabarit a changé de forme : plutôt que d'écrire dans un document dont
      // on ne reconnaît plus la structure, on n'attache rien, et l'écran le dit.
      return undefined;
    }

    const style = frameDocument.createElement('style');
    style.textContent = composerStyles(themeRef.current, { skinned: found !== null });
    frameDocument.head.appendChild(style);

    // Toute la cellule accueille la surface de rédaction : le gabarit ne porte plus
    // de titre, l'objet étant indépendant du contenu.
    cell.replaceChildren();

    const host = frameDocument.createElement('div');
    cell.appendChild(host);

    const measure = () => {
      const body = frameDocument.body;
      if (body) {
        setHeight(Math.max(480, body.scrollHeight + 48));
      }
    };

    const editor = new Editor({
      element: host,
      extensions: found
        ? [...extensionsRef.current, EmailBlockSkinsExtension.configure({ skins: found.skins })]
        : extensionsRef.current,
      content: contentRef.current,
      injectCSS: false,
      onUpdate: ({ editor: instance }) => {
        // ProseMirror crée les `attrs` de ses nœuds et de ses marques sans
        // prototype (`Object.create(null)`). React n'accepte pas un tel objet
        // dans les arguments d'une action serveur : il l'envoie en référence
        // temporaire, illisible côté serveur, et boutons, images, liens et
        // variables y arrivaient vides, donc retirés par la normalisation. La
        // copie structurée ne produit que des objets ordinaires.
        onUpdateRef.current(structuredClone(instance.getJSON()));
        measure();
      },
    });

    onEditorChangeRef.current(editor);

    /**
     * Position du **bloc de premier niveau** qui porte le curseur, et non du
     * caractère : c'est le bloc que la barre commande, donc c'est à lui qu'elle
     * s'ancre.
     */
    // Vrai dès la première entrée dans la rédaction, et plus jamais faux : la
    // barre paraît quand un bloc est sélectionné, et **reste**. Se fier à
    // `isFocused` la ferait disparaître au premier clic sur l'une de ses
    // commandes — cliquer dans la page retire le focus à l'iframe, donc à
    // l'éditeur, avant même que le clic n'aboutisse.
    let hasEntered = false;

    const reportBlockRect = () => {
      if (editor.isDestroyed || !hasEntered) {
        onBlockRectRef.current(null);
        return;
      }

      const { selection } = editor.state;
      const resolved = editor.state.doc.resolve(selection.from);
      // Un bouton ou une image se sélectionne en entier : la sélection est
      // alors posée à la racine, juste devant le bloc, et c'est ce bloc que la
      // barre commande. Toute autre sélection à la racine n'appartient à aucun
      // bloc — et `before(1)` y lèverait.
      const blockPosition =
        resolved.depth > 0 ? resolved.before(1) : selection instanceof NodeSelection ? selection.from : null;
      const node = blockPosition === null ? null : editor.view.nodeDOM(blockPosition);

      if (!(node instanceof HTMLElement)) {
        onBlockRectRef.current(null);
        return;
      }

      const rect = node.getBoundingClientRect();
      onBlockRectRef.current({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    };

    const onEditorFocus = () => {
      hasEntered = true;
      reportBlockRect();
    };

    editor.on('transaction', reportBlockRect);
    editor.on('focus', onEditorFocus);

    // Toute la carte donne le focus à la rédaction, pas seulement les lignes
    // déjà écrites : cliquer dans la marge de l'e-mail place le curseur à la fin
    // plutôt que de ne rien faire.
    const focusFromCard = (event: MouseEvent) => {
      const target = event.target;
      if (editor.isDestroyed || (target instanceof Node && host.contains(target))) {
        return;
      }

      event.preventDefault();
      editor.commands.focus('end');
    };
    cell.addEventListener('mousedown', focusFromCard);

    // Un clic qui suivrait un lien comme dans une page ferait quitter le gabarit
    // à l'iframe, et l'éditeur disparaîtrait avec la saisie non enregistrée.
    // Dans la rédaction, aucun lien ne se suit. Le chemin
    // de l'événement est lu par nom de nœud et non par `instanceof` : les nœuds
    // de l'iframe n'appartiennent pas à la fenêtre de la page.
    const keepLinksInPlace = (event: MouseEvent) => {
      for (const target of event.composedPath()) {
        if (target === host) {
          return;
        }

        if ('nodeName' in target && target.nodeName === 'A') {
          event.preventDefault();
          return;
        }
      }
    };
    host.addEventListener('click', keepLinksInPlace);

    measure();
    const timer = frameDocument.defaultView?.setInterval(measure, 500);

    return () => {
      if (timer !== undefined) {
        frameDocument.defaultView?.clearInterval(timer);
      }
      cell.removeEventListener('mousedown', focusFromCard);
      host.removeEventListener('click', keepLinksInPlace);
      editor.off('transaction', reportBlockRect);
      editor.off('focus', onEditorFocus);
      editor.destroy();
      onEditorChangeRef.current(null);
    };
  }, []);

  const cleanupRef = React.useRef<(() => void) | undefined>(undefined);

  const handleLoad = React.useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = attach();
    setIsUnreadable(cleanupRef.current === undefined);
  }, [attach]);

  // Rendue côté serveur, l'iframe charge dès l'arrivée du HTML, souvent avant
  // l'hydratation : son `load` part alors sans qu'aucun gestionnaire React
  // l'écoute, et l'éditeur ne se monterait jamais — l'écran resterait un aperçu.
  // Au montage, un document déjà chargé est donc rattaché tout de suite ;
  // `attach` ne fait rien tant que la carte du gabarit est absente, et le `load`
  // à venir prend le relais.
  React.useEffect(() => {
    if (cleanupRef.current === undefined && frameRef.current?.contentDocument?.readyState === 'complete') {
      cleanupRef.current = attach();
    }
  }, [attach]);

  React.useEffect(() => () => cleanupRef.current?.(), []);

  return (
    <>
      {isUnreadable && (
        <p role="alert" className="p-4 text-sm text-destructive-strong">
          Le modèle d’e-mail ne dit pas où écrire : la rédaction est indisponible.
        </p>
      )}
      <iframe
        ref={frameRef}
        // `reloadToken` force le rechargement après un enregistrement : l'iframe
        // rend alors de nouveau l'e-mail réel, converti par le gabarit.
        key={reloadToken}
        src={previewUrl}
        title="Rédaction dans le gabarit de l'e-mail"
        onLoad={handleLoad}
        className="w-full border-0"
        style={{ height }}
      />
    </>
  );
}
