/**
 * Réglages de l'éditeur d'e-mail : ce que chaque usage autorise.
 *
 * L'éditeur n'appelle lui-même aucune action serveur et n'importe aucun paquet
 * métier : tout ce qui dépend de l'usage (envoi d'image, variables, cibles des
 * boutons) lui est passé ici. Les règles d'enregistrement, elles, restent à
 * l'usage, revérifiées côté serveur : l'éditeur n'en est jamais la seule garde.
 */

export type EmailEditorImageUploadResult = { ok: true; url: string } | { ok: false; error: string };

export interface EmailEditorImageUpload {
  /** Téléverse le fichier et renvoie son adresse publique `https`. */
  upload: (file: File) => Promise<EmailEditorImageUploadResult>;
  /** Taille maximale, vérifiée avant l'envoi pour un message clair. */
  maxBytes: number;
  /** Message affiché quand le fichier dépasse `maxBytes`. */
  tooLargeMessage: string;
}

export interface EmailEditorVariable {
  key: string;
  label: string;
  /** La variable porte une adresse construite par l'application (connexion, invitation…). */
  isLink?: boolean;
}

export interface EmailEditorFeatures {
  /** Envoi d'image. Absent : ni bouton image, ni nœud image dans le schéma. */
  image?: EmailEditorImageUpload;
  /** Variables insérables en pastilles. Absent : ni menu, ni nœud variable. */
  variables?: readonly EmailEditorVariable[];
  /**
   * Cibles d'un bouton :
   * - `https` : une adresse `https` saisie librement (newsletter) ;
   * - `link-variables` : une des variables de lien, et rien d'autre (modèle
   *   d'e-mail système). Sans variable de lien, aucun bouton ne s'insère.
   */
  buttonTargets: 'https' | 'link-variables';
}

export function linkVariablesOf(features: EmailEditorFeatures): readonly EmailEditorVariable[] {
  return (features.variables ?? []).filter((variable) => variable.isLink === true);
}
