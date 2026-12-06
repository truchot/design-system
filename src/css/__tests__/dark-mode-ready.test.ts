/**
 * Clair et sombre par construction — Gherkin BDD.
 *
 * Feature: Des composants prêts pour le mode clair et le mode sombre
 *   En tant qu'application qui utilise le design system, avec ou sans `.dark`
 *   Je veux que chaque composant prenne ses couleurs dans les tokens
 *   Afin qu'il reste lisible dans les deux modes et sous n'importe quel thème
 *
 * Une couleur écrite en dur (`bg-white`, `text-gray-500`, `#1A444A`,
 * `rgb(…)`) ne change pas avec le mode : elle est interdite dans les
 * composants. Seuls font exception les fichiers qui dessinent ce qui ne suit
 * pas l'écran : la feuille imprimée d'un document et le gabarit d'un e-mail
 * envoyé, toujours clairs (voir `.light` dans tokens.css).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(__dirname, '../..');

/** Fichiers autorisés à écrire des couleurs, et pourquoi. */
const ALLOWED: Record<string, string> = {
  'css/tokens.css': 'les tokens eux-mêmes : la seule source des couleurs',
  'document-editor/model/DocumentStyle.ts': 'le style de la feuille imprimée, toujours claire',
  'document-editor/DocumentEditor.tsx': 'la feuille imprimée (fond blanc, ombres de la page)',
  'email-editor/emailTemplateTheme.ts': "le gabarit de l'e-mail envoyé, toujours clair",
  'email-editor/emailEditorExtensions.ts': "le bouton de l'e-mail envoyé",
  'email-editor/extensions/EmailButton.ts': "le bouton de l'e-mail envoyé",
  'email-editor/EmailComposer.tsx': "le gabarit de l'e-mail, rendu dans son propre document",
};

const PALETTE =
  '(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}';
const HARDCODED = [
  new RegExp(
    `\\b(?:bg|text|border(?:-[trblxy])?|ring(?:-offset)?|fill|stroke|from|via|to|divide|outline|shadow|decoration|caret|accent|placeholder)-(?:${PALETTE}|white|black)\\b`,
  ),
  /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\b/,
  /\brgba?\(/,
];

function sourcesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    // Les tests et les décors des stories ne sont pas livrés.
    if (statSync(path).isDirectory()) return ['__tests__', '_stories', '_docs'].includes(name) ? [] : sourcesUnder(path);
    if (/\.(stories|test)\.tsx?$/.test(name) || !/\.(tsx?|css)$/.test(name)) return [];
    return [path];
  });
}

/** Le code sans ses commentaires ni les sélecteurs d'attribut (`[stroke='#ccc']`), qui ne colorent rien. */
function codeOf(file: string): string {
  return readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ''))
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
    .replace(/\[[a-z-]+='#[0-9a-fA-F]+'\]/g, '');
}

describe('Feature: Des composants prêts pour le mode clair et le mode sombre', () => {
  it('Given les composants du design system, Then aucun ne colore avec une couleur écrite en dur', () => {
    const offenders = sourcesUnder(SRC)
      .filter((file) => !(relative(SRC, file) in ALLOWED))
      .flatMap((file) =>
        codeOf(file)
          .split('\n')
          .flatMap((line, index) => {
            const match = HARDCODED.map((pattern) => line.match(pattern)?.[0]).find(Boolean);
            return match ? [`${relative(SRC, file)}:${index + 1} ${match}`] : [];
          }),
      );

    expect(offenders).toEqual([]);
  });

  it('Given les tokens, Then chaque couleur sémantique du mode clair a sa valeur en mode sombre', () => {
    const tokens = readFileSync(join(SRC, 'css/tokens.css'), 'utf8');
    const block = (selector: RegExp) => tokens.match(selector)?.[1] ?? '';
    const names = (css: string) => new Set([...css.matchAll(/^\s*(--[a-z-]+):/gm)].map(([, name]) => name));
    const light = names(block(/:root,\s*\.light\s*\{([\s\S]*?)\n\}/));
    const dark = names(block(/\n\.dark\s*\{([\s\S]*?)\n\}/));
    // Ce qui ne change pas avec le mode : l'encre posée sur une couleur pleine,
    // le voile, les dégradés des étoiles, et ce qui se déduit d'autres tokens.
    const sameInBothModes = /-foreground$|^--overlay$|^--star-|^--variable-pill/;

    const missing = [...light].filter((name) => !dark.has(name) && !sameInBothModes.test(name));

    expect(missing).toEqual([]);
  });

  it('Given le thème Tailwind, Then chaque token qu\'il lit est défini', () => {
    const theme = readFileSync(join(SRC, 'css/theme.css'), 'utf8');
    const tokens = readFileSync(join(SRC, 'css/tokens.css'), 'utf8');
    const defined = new Set([...`${tokens}\n${theme}`.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(([, name]) => name));
    // `--font-family-brand` est posée par l'application, avec un repli.
    const read = [...theme.matchAll(/var\((--[a-z0-9-]+)\)/g)].map(([, name]) => name);

    expect(read.filter((name) => !defined.has(name) && name !== '--font-family-brand')).toEqual([]);
  });
});
