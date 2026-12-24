import type { Extensions } from '@tiptap/core';
import Placeholder from '@tiptap/extension-placeholder';
import StarterKit from '@tiptap/starter-kit';
import { BlockActions } from '../index';

import type { EmailEditorFeatures } from './emailEditorFeatures';
import { DEFAULT_EMAIL_TEMPLATE_THEME, emailTemplateClasses, type EmailTemplateTheme } from './emailTemplateTheme';
import { EmailButton } from './extensions/EmailButton';
import { FlatLists } from './extensions/FlatLists';
import { EmailImage } from './extensions/EmailImage';
import { EmailVariable } from './extensions/EmailVariable';

/**
 * Schéma de l'éditeur d'e-mail : titre, paragraphe, listes à puces et
 * numérotées, bouton, image si l'usage en envoie, trois marques, et les
 * variables si l'usage en déclare.
 *
 * La restriction passe par le **schéma**, pas par l'interface : aucun bouton
 * n'est désactivé, le schéma ne connaît simplement que ce qui est autorisé.
 * ProseMirror ramène alors de lui-même tout collage inconnu au paragraphe et
 * retire les marques qu'il ne connaît pas — couleur, police, souligné, barré,
 * code — sans qu'une ligne soit écrite pour ça. Sans envoi d'image, le nœud
 * image n'existe pas : une image collée est retirée de la même façon.
 *
 * Exporté en module à part pour être testable sans DOM d'éditeur : `getSchema()`
 * suffit à prouver ce que l'éditeur accepte.
 *
 * Seules `bold`, `italic`, `strike` et `link` restent actives, avec les listes ;
 * tout le reste de `StarterKit` est désactivé, ce qui évite d'ajouter la
 * moindre dépendance npm pour restreindre le texte.
 */
export function createEmailEditorExtensions(
  features: EmailEditorFeatures,
  theme: Pick<
    EmailTemplateTheme,
    'classPrefix' | 'buttonBackground' | 'buttonColor' | 'buttonAlign' | 'buttonStyle'
  > = DEFAULT_EMAIL_TEMPLATE_THEME,
): Extensions {
  const classes = emailTemplateClasses(theme);
  const extensions: Extensions = [
    StarterKit.configure({
      blockquote: false,
      code: false,
      codeBlock: false,
      underline: false,
      // Un lien est une adresse web et rien d'autre : `mailto:` est refusé, un
      // appel à l'action passe par le bloc bouton (Q1). `autolink` est coupé
      // pour qu'une adresse tapée ne devienne pas un lien sans qu'on le
      // demande, et `openOnClick` pour qu'un clic dans l'éditeur ne quitte pas
      // la page.
      link: {
        autolink: false,
        openOnClick: false,
        protocols: ['https'],
        HTMLAttributes: { class: classes.link },
      },
      horizontalRule: false,
      trailingNode: false,
      // Les six niveaux sont **reconnus** pour qu'un titre collé depuis un
      // traitement de texte reste un titre : l'extension n'enregistre de règle de
      // lecture que pour les niveaux déclarés, et un `h1` absent de cette liste
      // retomberait en paragraphe. La normalisation les réduit ensuite tous à un
      // seul bloc titre, et la barre d'outils n'en propose qu'un — un contenu
      // rouvert est donc toujours en niveau 2.
      heading: { levels: [1, 2, 3, 4, 5, 6] },
    }),
    EmailButton.configure({
      className: classes.button,
      background: theme.buttonBackground ?? DEFAULT_EMAIL_TEMPLATE_THEME.buttonBackground ?? '#000000',
      color: theme.buttonColor ?? DEFAULT_EMAIL_TEMPLATE_THEME.buttonColor ?? '#ffffff',
      align: theme.buttonAlign ?? 'center',
      style: theme.buttonStyle ?? {},
    }),
    FlatLists,
    // Monter, descendre, dupliquer, insérer, supprimer un bloc : ceux de
    // l'e-mail sont les enfants directs du document, et dans une liste, ses
    // éléments.
    BlockActions.configure({ containers: ['doc', 'bulletList', 'orderedList'] }),
    Placeholder.configure({
      placeholder: "Rédigez le contenu de l'e-mail…",
      // `showOnlyCurrent` vaut `true` par défaut : l'invite ne paraît alors que
      // sur le nœud qui porte le curseur, donc **jamais à l'ouverture** d'un
      // contenu vide, tant que personne n'a cliqué. C'est exactement le moment
      // où elle est utile.
      showOnlyCurrent: false,
    }),
  ];

  if (features.image !== undefined) {
    extensions.push(EmailImage);
  }

  if (features.variables !== undefined) {
    extensions.push(
      EmailVariable.configure({
        className: classes.variable,
        labels: Object.fromEntries(features.variables.map((variable) => [variable.key, variable.label])),
      })
    );
  }

  return extensions;
}
