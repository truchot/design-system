/**
 * Variables d'un contenu d'e-mail, écrites `{{clé}}` dans le texte, un libellé
 * ou une cible de lien. Une seule définition de la syntaxe, partagée par la
 * normalisation, l'éditeur et les règles d'enregistrement.
 */
export const EMAIL_VARIABLE_PATTERN = /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g;

/** `{{clé}}`, sous la forme exacte que la normalisation écrit. */
export function emailVariablePlaceholder(key: string): string {
  return `{{${key}}}`;
}

/** Clés des variables citées dans un texte, dans l'ordre et avec répétitions. */
export function emailVariableKeysIn(text: string): string[] {
  return Array.from(text.matchAll(EMAIL_VARIABLE_PATTERN), (match) => match[1] ?? '');
}

/** Morceau d'un texte : du texte, ou une variable connue de l'éditeur. */
export type EmailVariableSegment = { kind: 'text'; text: string } | { kind: 'variable'; key: string };

/**
 * Découpe un texte en morceaux de texte et en variables **connues**, pour que
 * l'éditeur affiche chacune en pastille. Une clé absente de la liste reste du
 * texte, tel qu'il a été écrit.
 */
export function splitEmailVariables(text: string, variableKeys: ReadonlySet<string>): EmailVariableSegment[] {
  const segments: EmailVariableSegment[] = [];
  let cursor = 0;

  if (variableKeys.size > 0) {
    for (const match of text.matchAll(EMAIL_VARIABLE_PATTERN)) {
      const key = match[1];
      const start = match.index ?? 0;

      if (!variableKeys.has(key)) {
        continue;
      }

      if (start > cursor) {
        segments.push({ kind: 'text', text: text.slice(cursor, start) });
      }

      segments.push({ kind: 'variable', key });
      cursor = start + match[0].length;
    }
  }

  if (cursor < text.length) {
    segments.push({ kind: 'text', text: text.slice(cursor) });
  }

  return segments;
}
