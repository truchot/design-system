/**
 * Storybook rend le design system comme l'application — Gherkin BDD.
 *
 * Feature: Un Storybook fidèle à l'application
 *   En tant que personne qui conçoit ou relit une interface du design system
 *   Je veux que Storybook affiche les composants exactement comme l'application
 *   Afin de juger un composant sans avoir à lancer l'app
 *
 * Storybook charge la feuille globale publiée (`styles.css`), celle qu'une
 * application importe : impossible qu'ils divergent. Le
 * style des coins ne se pose que sur des règles CSS : une story qui écrit son
 * rayon en `style` inline garde un arrondi classique, que l'app n'a nulle part.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';
import { describe, expect, it } from 'vitest';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const smoothCorners = require('../smooth-corners.cjs');

const ROOT = resolve(__dirname, '../../..');
const DS_SRC = resolve(ROOT, 'src');
const SHARED_ENTRY = resolve(DS_SRC, 'css/globals.css');
const STORYBOOK_ENTRY = resolve(ROOT, '.storybook/preview.css');

/** Les `@import` d'une feuille, résolus en chemins absolus quand ils sont relatifs. */
function importsOf(file: string): string[] {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/@import\s+["']([^"']+)["']/g)].map(([, spec]) =>
    spec.startsWith('.') ? resolve(file, '..', spec) : spec,
  );
}

function storiesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return storiesUnder(path);
    return /\.stories\.tsx?$/.test(name) ? [path] : [];
  });
}

async function compile(file: string): Promise<string> {
  const result = await postcss([tailwindcss({ base: ROOT }), smoothCorners()]).process(
    readFileSync(file, 'utf8'),
    { from: file },
  );
  return result.css;
}

describe('Feature: Un Storybook fidèle à l\'application', () => {
  describe('Scenario: l\'application et Storybook chargent la même feuille globale', () => {
    it('Given la feuille d\'entrée de Storybook, Then elle importe uniquement la feuille globale du design system', () => {
      expect(importsOf(STORYBOOK_ENTRY)).toEqual([SHARED_ENTRY]);
    });

    it('Given le paquet publié, Then styles.css est cette même feuille globale', () => {
      const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
      expect(pkg.exports['./styles.css']).toBe('./dist/css/globals.css');
    });
  });

  describe('Scenario: la feuille globale porte le rendu de base de l\'application', () => {
    it('Given la feuille globale compilée comme dans l\'app, Then le texte est lissé dans la police de marque et les coins suivent le style du thème', async () => {
      const css = await compile(SHARED_ENTRY);

      expect(css).toMatch(/-webkit-font-smoothing:\s*antialiased/);
      expect(css).toMatch(/--default-font-family:\s*var\(--font-family-brand/);
      expect(css).toMatch(/\.rounded-md\s*\{[^}]*corner-shape:\s*var\(--corner-shape/);
    }, 60_000);
  });

  describe('Scenario: aucune story ne contourne les squircles', () => {
    it('Given toutes les stories du design system, Then aucune ne pose un rayon en style inline', () => {
      const offenders = storiesUnder(DS_SRC)
        .filter((file) => /\bborderRadius\s*:/.test(readFileSync(file, 'utf8')))
        .map((file) => relative(ROOT, file));

      expect(offenders).toEqual([]);
    });
  });
});
