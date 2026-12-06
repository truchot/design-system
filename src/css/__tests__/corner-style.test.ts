/**
 * La valeur d'un rayon et le style de son coin — Gherkin BDD.
 *
 * Feature: Choisir le style des coins sans toucher aux rayons
 *   En tant qu'application qui utilise le design system
 *   Je veux choisir entre des coins arrondis et des coins squircle
 *   Afin de garder mes paliers de rayon quel que soit le style choisi
 *
 * La valeur vient des paliers `--radius-*` ; le style, de `--corner-shape` et
 * `--corner-scale`, que `data-corner-style` change pour tout un sous-arbre.
 */
import postcss from 'postcss';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const cornerStyles = require('../smooth-corners.cjs');

async function compile(css: string): Promise<string> {
  return (await postcss([cornerStyles()]).process(css, { from: undefined })).css;
}

describe('Feature: Choisir le style des coins sans toucher aux rayons', () => {
  describe('Scenario: un rayon passe par le style du thème', () => {
    it('Given un palier de rayon, Then le coin lit le style et le rayon garde sa valeur, multipliée par l\'échelle du style', async () => {
      const css = await compile('.card { border-radius: var(--radius-md); }');

      expect(css).toContain('corner-shape: var(--corner-shape, round)');
      expect(css).toContain('border-radius: calc(var(--radius-md) * var(--corner-scale, 1))');
    });

    it('Given un rayon écrit en clair, Then sa valeur n\'est jamais réécrite', async () => {
      const css = await compile('.toast { border-radius: 0.5rem !important; }');

      expect(css).toContain('border-radius: calc(0.5rem * var(--corner-scale, 1)) !important');
    });

    it('Given deux coins d\'un même côté, Then chacun suit le style, les coins à zéro restent à zéro', async () => {
      const css = await compile(
        '.tab { border-top-left-radius: var(--radius-md); border-top-right-radius: var(--radius-md); border-radius: 8px 8px 0 0; }',
      );

      expect(css.match(/corner-shape:/g)).toHaveLength(1);
      expect(css).toContain('border-top-right-radius: calc(var(--radius-md) * var(--corner-scale, 1))');
      expect(css).toContain('border-radius: calc(8px * var(--corner-scale, 1)) calc(8px * var(--corner-scale, 1)) 0 0');
    });
  });

  describe('Scenario: ce qui garde toujours un arrondi classique', () => {
    it.each([
      ['un cercle', '.avatar { border-radius: 50%; }'],
      ['une pilule', '.badge { border-radius: calc(infinity * 1px); }'],
      ['une pilule par sa hauteur', '.chip { height: 24px; border-radius: 8px; }'],
    ])('Given %s, Then il reste rond, sans échelle', async (_, input) => {
      const css = await compile(input);

      expect(css).toContain('corner-shape: round');
      expect(css).not.toContain('--corner-scale');
    });

    it('Given un rayon de moins de 5 px, Then rien ne change', async () => {
      expect(await compile('.tick { border-radius: 2px; }')).toBe('.tick { border-radius: 2px; }');
    });

    it('Given une règle qui choisit son propre corner-shape, Then elle est laissée telle quelle', async () => {
      const input = '.notch { corner-shape: bevel; border-radius: 12px; }';
      expect(await compile(input)).toBe(input);
    });

    it('Given le plugin passé deux fois, Then le rayon n\'est pas multiplié deux fois', async () => {
      const once = await compile('.card { border-radius: var(--radius-md); }');
      expect(await compile(once)).toBe(once);
    });
  });

  describe('Scenario: le style se choisit par data-corner-style', () => {
    const tokens = readFileSync(resolve(__dirname, '../tokens.css'), 'utf8');

    it('Given les tokens, Then le squircle est le style par défaut là où le navigateur le connaît', () => {
      expect(tokens).toMatch(
        /@supports \(corner-shape: squircle\) \{\s*:root,\s*\[data-corner-style="squircle"\] \{\s*--corner-shape: squircle;\s*--corner-scale: 1\.715;/,
      );
    });

    it('Given data-corner-style="round", Then les coins redeviennent des arrondis classiques, au rayon d\'origine', () => {
      expect(tokens).toMatch(/\[data-corner-style="round"\] \{\s*--corner-shape: round;\s*--corner-scale: 1;/);
    });
  });
});
