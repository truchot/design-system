/**
 * A variable as written in a template's text: `{{key}}`, the key in lower
 * snake case. Returns a fresh global expression each time, since a shared
 * global one keeps its `lastIndex` between calls. Group 1 is the key.
 */
export function templateVariablePattern(): RegExp {
  return /\{\{([a-z][a-z0-9_]*)\}\}/g;
}

/** Une variable que l'on peut insérer dans un document, montrée en pastille par son libellé. */
export interface TemplateVariableData {
  key: string;
  label: string;
  description?: string;
  defaultValue?: string;
  /** Titre de la section du menu Variables où elle se range (« Vos formules ») ; aucun pour les données. */
  group?: string;
  /**
   * `image` : une image (son adresse), source d'un bloc Image, jamais écrite
   * dans le texte ; `text` (par défaut) : un texte, inséré dans le texte.
   */
  kind?: 'text' | 'image';
}
