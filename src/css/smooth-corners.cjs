/**
 * Coins du design system : la valeur du rayon et le style du coin.
 *
 * Plugin PostCSS partagé par l'application (après `@tailwindcss/postcss`) et
 * Storybook (postcss.config.mjs). Il sépare deux choses :
 *
 * - **la valeur du rayon** : les paliers `--radius-*` de `theme.css`, ou un
 *   rayon écrit en clair. Le plugin ne la modifie jamais.
 * - **le style du coin** : `--corner-shape` (`round`, l'arrondi classique, ou
 *   `squircle`, le coin lissé) et `--corner-scale`, posés dans `tokens.css` et
 *   choisis par `data-corner-style` sur n'importe quel ancêtre.
 *
 * Pour cela, chaque `border-radius` reçoit `corner-shape: var(--corner-shape)`
 * et chacun de ses rayons est multiplié par `var(--corner-scale)` : à rayon
 * égal, un squircle paraît plus petit qu'un arrondi, le style squircle agrandit
 * donc le rayon de 1,715. Le style se résout là où le coin est dessiné : un
 * bloc en `data-corner-style="round"` a des coins arrondis dans une page en
 * squircle.
 *
 * Restent à l'écart, toujours arrondis et jamais agrandis :
 * - les cercles et les pilules : rayon de 50 % et plus, rayon « infini »
 *   (`rounded-full` : `calc(infinity * 1px)`, que Tailwind réécrit en
 *   `3.40282e38px` en production), ou rayon qui dépasse la moitié de la
 *   hauteur ou de la largeur écrites dans la même règle ;
 * - les rayons de moins de 5 px, où le style ne se voit pas.
 *
 * Une règle qui écrit son propre `corner-shape` n'est pas touchée.
 *
 * Un rayon lu dans un token (`var(--radius-control)`, ou `rounded-sm` qui lit
 * `var(--radius-1)`) est mesuré à sa valeur dans `tokens.css`, posé à côté de
 * ce fichier : un cercle ou un petit coin écrits par un token sont reconnus
 * comme les autres. La déclaration, elle, garde la variable.
 *
 * En CommonJS parce que Next.js charge les plugins PostCSS par `require()` et
 * n'accepte qu'un nom ou un chemin, pas une fonction.
 */

/** Agrandissement d'un squircle qui découpe la même surface qu'un arrondi. */
const SQUIRCLE_SCALE = 1.715;
/** Au-delà de ce rayon (en px), aucun coin n'est un coin : c'est une pilule. */
const ROUND_RADIUS_PX = 999;
/** En deçà de ce rayon (en px), le style du coin ne se voit pas. */
const MIN_STYLED_RADIUS_PX = 5;

const RADIUS_PROP = /^border(-[a-z]+)*-radius$/;
const SIZE_PROPS = new Set(['block-size', 'height', 'inline-size', 'width']);
const LENGTH = /^(-?\d*\.?\d+(?:e[+-]?\d+)?)(px|rem|em)?$/i;
const STYLED_SHAPE = 'var(--corner-shape, round)';
const SCALE = 'var(--corner-scale, 1)';

/** Les rayons déclarés dans `tokens.css` (`--radius-1: 0.375rem`…), par nom. */
function readRadiusTokens() {
  const tokens = new Map();
  try {
    const css = require('node:fs').readFileSync(require('node:path').join(__dirname, 'tokens.css'), 'utf8');
    for (const match of css.matchAll(/(--radius-[\w-]+)\s*:\s*([^;}]+);/g)) {
      if (!tokens.has(match[1])) tokens.set(match[1], match[2].trim());
    }
  } catch {
    // Sans tokens.css, un rayon en variable n'est pas mesuré : il prend le style du thème.
  }
  return tokens;
}

const RADIUS_TOKENS = readRadiusTokens();
const VAR = /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/;

/** La valeur à mesurer : chaque `var(--radius-…)` remplacé par sa valeur, de proche en proche. */
function resolved(value) {
  let current = value;
  for (let depth = 0; depth < 8; depth += 1) {
    const match = current.match(VAR);
    if (!match) return current;
    const replacement = RADIUS_TOKENS.get(match[1]) ?? match[2];
    if (replacement === undefined) return current;
    current = current.replace(match[0], replacement.trim());
  }
  return current;
}

/** Une longueur littérale en px, ou `undefined` si ce n'en est pas une. */
function toPixels(term) {
  const match = term.match(LENGTH);
  if (!match) return undefined;
  const number = Number(match[1]);
  return !match[2] || match[2].toLowerCase() === 'px' ? number : number * 16;
}

/** Les rayons d'une valeur, découpés aux espaces hors des parenthèses (`/` compris). */
function termsOf(value) {
  const terms = [];
  let depth = 0;
  let current = '';
  for (const char of value) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (/\s/.test(char) && depth === 0) {
      if (current) terms.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  if (current) terms.push(current);
  return terms;
}

function isRound(value, sizes) {
  if (/infinity/i.test(value)) return true;
  const terms = termsOf(value).filter((term) => term !== '/');
  if (terms.some((term) => /^\d*\.?\d+%$/.test(term) && parseFloat(term) >= 50)) return true;
  const radii = terms.map(toPixels).filter((px) => px !== undefined);
  if (radii.some((px) => px >= ROUND_RADIUS_PX)) return true;
  if (radii.length === 0) return false;
  const largest = Math.max(...radii);
  return sizes.some((size) => {
    const px = toPixels(size.trim());
    return px !== undefined && 2 * largest * SQUIRCLE_SCALE > px;
  });
}

function isTooSmall(value) {
  const terms = termsOf(value).filter((term) => term !== '/');
  return terms.length > 0 && terms.every((term) => {
    const px = toPixels(term);
    return px !== undefined && px < MIN_STYLED_RADIUS_PX;
  });
}

/** Multiplie chaque rayon par l'échelle du style ; `0` et `/` restent tels quels. */
function scaled(value) {
  return termsOf(value)
    .map((term) => (term === '/' || toPixels(term) === 0 ? term : `calc(${term} * ${SCALE})`))
    .join(' ');
}

const cornerStyles = () => ({
  postcssPlugin: 'ds-corner-styles',
  Declaration(decl) {
    if (!RADIUS_PROP.test(decl.prop) || decl.value.includes('--corner-scale')) return;
    const siblings = decl.parent.nodes.filter((node) => node.type === 'decl');
    const shape = siblings.find((node) => node.prop === 'corner-shape');

    const measured = resolved(decl.value);

    // Un second rayon de la même règle (`rounded-t-md`) : le style est déjà posé.
    if (shape && shape.value === STYLED_SHAPE) {
      if (!isTooSmall(measured)) decl.value = scaled(decl.value);
      return;
    }
    if (shape) return;

    if (/^(inherit|initial|unset|revert(-layer)?)$/.test(decl.value)) {
      decl.cloneBefore({ prop: 'corner-shape', value: decl.value });
      return;
    }
    const sizes = siblings.filter((node) => SIZE_PROPS.has(node.prop)).map((node) => node.value);
    if (isRound(measured, sizes)) {
      decl.cloneBefore({ prop: 'corner-shape', value: 'round' });
      return;
    }
    if (isTooSmall(measured)) return;

    decl.cloneBefore({ prop: 'corner-shape', value: STYLED_SHAPE });
    decl.value = scaled(decl.value);
  },
});
cornerStyles.postcss = true;

module.exports = cornerStyles;
