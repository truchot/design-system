/**
 * Le theme builder — Gherkin BDD.
 *
 * Feature: Un thème réglé par trois paramètres
 *   En tant que personne qui habille une application avec le design system
 *   Je veux choisir une marque, un arrondi et une police
 *   Afin que la plupart des composants suivent, en clair comme en sombre
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, THEME_BRANDS, hexToOklch, themeCss, themeTokens } from '../../tokens/_docs/theme-builder';

const SRC = resolve(__dirname, '../..');
const tokens = readFileSync(join(SRC, 'css/tokens.css'), 'utf8');

describe('Feature: Un thème réglé par trois paramètres', () => {
  it('Given tokens.css, Then l\'action principale, le focus et la barre latérale lisent la marque', () => {
    for (const token of ['--primary', '--ring', '--sidebar-primary']) {
      expect(tokens).toContain(`${token}: var(--brand);`);
    }
    expect(tokens).toContain('--primary-foreground: var(--brand-foreground);');
  });

  it('Given la marque par défaut, Then elle vaut le noir de --neutral-900', () => {
    const [L, C] = hexToOklch(DEFAULT_THEME.brand);
    expect(L).toBeCloseTo(0.205, 2);
    expect(C).toBeLessThan(0.001);
  });

  it.each(THEME_BRANDS.map((brand) => [brand.title, brand.value]))(
    'Given la marque %s, Then son texte tient 4,5:1 et son focus 3:1, en clair et en sombre',
    (_title, brand) => {
      const { checks } = themeTokens({ ...DEFAULT_THEME, brand });
      for (const check of checks) {
        expect(check.light).toBeGreaterThanOrEqual(check.min);
        expect(check.dark).toBeGreaterThanOrEqual(check.min);
      }
    },
  );

  it('Given un arrondi doublé, Then les quatre paliers de rayon doublent', () => {
    const { root } = themeTokens({ ...DEFAULT_THEME, radius: 2 });
    expect(root).toMatchObject({ '--radius-1': '0.75rem', '--radius-2': '1rem', '--radius-3': '1.25rem', '--radius-4': '1.75rem' });
  });

  it('Given le CSS exporté, Then il pose la marque en clair et en sombre', () => {
    const css = themeCss({ ...DEFAULT_THEME, brand: '#2f4fd8' });
    expect(css).toMatch(/:root,\n\.light \{\n {2}--brand: oklch/);
    expect(css).toMatch(/\.dark \{\n {2}--brand: oklch/);
  });
});

describe('Feature: Des rayons concentriques au thème', () => {
  it('Given l\'icône ronde d\'un bouton, Then son rayon se déduit du rayon du bouton', () => {
    const button = readFileSync(join(SRC, 'primitives/button.tsx'), 'utf8');
    expect(button).toMatch(/rounded-\[max\(0px,calc\(min\(var\(--btn-r\)\*var\(--corner-scale,1\)/);
  });

  it.each([
    ['primitives/switch.tsx', 'rounded-sm'],
    ['primitives/loading-spinner.tsx', 'rounded-sm'],
    ['primitives/progress.tsx', 'rounded-sm'],
    ['primitives/checkbox.tsx', 'rounded-[calc(var(--radius-1)/2)]'],
  ])('Given %s, Then son rayon suit le palier des contrôles', (file, radius) => {
    const source = readFileSync(join(SRC, file), 'utf8');
    expect(source).toContain(radius);
    expect(source).not.toMatch(/rounded-full|rounded-\[\d+px\]/);
  });
});
