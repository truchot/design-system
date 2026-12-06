/**
 * Coins « squircle » (lissés) du design system.
 *
 * Plugin PostCSS partagé par l'application (apps/web/postcss.config.mjs) et
 * Storybook (.storybook/main.ts), pour que les deux rendent les mêmes coins.
 * Il enveloppe `postcss-smooth-corners` avec les options du design system :
 *
 * - `auto` : chaque `border-radius` reçoit `corner-shape: squircle`, sauf les
 *   cercles, les pilules (`rounded-full`) et les rayons de moins de 5 px.
 * - formes rondes : un rayon « infini » (avatars, badges, pastilles en
 *   `rounded-full`) reçoit `corner-shape: round` avant que le plugin ne passe.
 *   `postcss-smooth-corners` ne reconnaît une pilule qu'à un rayon en % ou à
 *   une largeur connue : il prenait le `3.40282e38px` que Tailwind écrit en
 *   production pour `calc(infinity * 1px)` pour un rayon ordinaire et en
 *   faisait un squircle (un avatar en icône iOS).
 * - `props` : les variables `--radius-*` émises par Tailwind sont agrandies
 *   aussi. À rayon égal, un squircle paraît plus petit qu'un arrondi : le
 *   plugin multiplie le rayon par 1,715 sous `@supports (corner-shape: squircle)`.
 *
 * Les navigateurs sans `corner-shape` (Firefox, Safari à ce jour) ignorent la
 * propriété et le bloc `@supports` : ils gardent l'arrondi classique, au rayon
 * d'origine.
 *
 * Le plugin n'agrandit que des valeurs littérales : les paliers `--radius-*`
 * de `theme.css` sont donc écrits en dur, sans `calc(var(…))`.
 *
 * En CommonJS parce que Next.js charge les plugins PostCSS par `require()` et
 * n'accepte qu'un nom ou un chemin, pas une fonction : `postcss-smooth-corners`
 * n'existe qu'en module ES, dont `require()` rend l'espace de noms.
 */
const smoothCorners = require('postcss-smooth-corners').default;

/** Au-delà de ce rayon (en px), aucun coin n'est un coin : c'est une pilule. */
const ROUND_RADIUS_PX = 999;
const LENGTH = /(\d*\.?\d+(?:e[+-]?\d+)?)(px|rem|em)\b/gi;

function isFullyRound(value) {
  if (/infinity/i.test(value)) return true;
  return [...value.matchAll(LENGTH)].some(
    ([, number, unit]) => Number(number) * (unit.toLowerCase() === 'px' ? 1 : 16) >= ROUND_RADIUS_PX,
  );
}

/** Pose `corner-shape: round` sur les rayons infinis, avant `postcss-smooth-corners`. */
const keepRoundShapesRound = () => ({
  postcssPlugin: 'ds-round-shapes',
  Declaration(decl) {
    if (!/^border(-[a-z]+)*-radius$/.test(decl.prop) || !isFullyRound(decl.value)) return;
    if (decl.parent.some((node) => node.type === 'decl' && node.prop === 'corner-shape')) return;
    decl.cloneBefore({ prop: 'corner-shape', value: 'round' });
  },
});

const dsSmoothCorners = (options = {}) => ({
  postcssPlugin: 'ds-smooth-corners',
  plugins: [keepRoundShapesRound(), smoothCorners({ auto: true, props: /^--radius/, ...options })],
});
dsSmoothCorners.postcss = true;

module.exports = dsSmoothCorners;
