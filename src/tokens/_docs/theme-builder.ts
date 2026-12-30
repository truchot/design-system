/**
 * Theme builder : trois réglages, la marque, l'arrondi et la police, d'où se
 * déduisent les tokens d'un thème. Lu par la barre d'outils de Storybook
 * (menu « Thème », `.storybook/preview.tsx`) et par la page
 * « Tokens/Theme builder ».
 *
 * Les trois réglages ont été retenus pour leur portée : chacun change à lui
 * seul la plupart des composants (la police tous, l'arrondi et la marque les
 * trois quarts). Le reste du thème ne bouge pas.
 *
 * - **Marque** : une seule couleur. Sa valeur sombre s'en déduit (un noir
 *   devient gris clair, une couleur s'éclaircit) et le texte posé dessus est
 *   blanc ou noir, celui qui contraste le plus. `--primary`, `--ring` et
 *   `--sidebar-primary` lisent `--brand` dans tokens.css.
 * - **Arrondi** : un facteur sur les quatre paliers `--radius-1…4`. Le style
 *   du coin (squircle ou arrondi) reste celui de `data-corner-style`.
 * - **Police** : `--font-family-brand`, que le thème Tailwind lit déjà.
 */

export interface ThemeSettings {
  /** Couleur de marque, en hexadécimal (`#171717` par défaut, le noir actuel). */
  brand: string
  /** Facteur appliqué aux paliers de rayon (1 = les valeurs de tokens.css). */
  radius: number
  /** Clé de `THEME_FONTS`. */
  font: string
}

export const DEFAULT_THEME: ThemeSettings = { brand: '#171717', radius: 1, font: 'system' }

/** Marques proposées : le noir par défaut, puis des couleurs franches. */
export const THEME_BRANDS: { value: string; title: string }[] = [
  { value: '#171717', title: 'Noir (par défaut)' },
  { value: '#2f4fd8', title: 'Bleu' },
  { value: '#6d3fd1', title: 'Violet' },
  { value: '#0f7a5c', title: 'Émeraude' },
  { value: '#0b7285', title: 'Pétrole' },
  { value: '#c2410c', title: 'Orange' },
  { value: '#be185d', title: 'Framboise' },
  { value: '#a16207', title: 'Ocre' },
]

/** Crans d'arrondi, du carré au rond. */
export const THEME_RADII: { value: number; title: string }[] = [
  { value: 0, title: 'Carré' },
  { value: 0.5, title: 'Discret' },
  { value: 1, title: 'Actuel' },
  { value: 1.6, title: 'Doux' },
  { value: 2.4, title: 'Rond' },
]

/** Polices proposées : la police système (actuelle) et des Google Fonts. */
export const THEME_FONTS: Record<string, { title: string; stack: string | null; google?: string }> = {
  system: { title: 'Système (actuelle)', stack: null },
  inter: { title: 'Inter', stack: '"Inter", ui-sans-serif, system-ui, sans-serif', google: 'Inter' },
  geist: { title: 'Geist', stack: '"Geist", ui-sans-serif, system-ui, sans-serif', google: 'Geist' },
  'dm-sans': { title: 'DM Sans', stack: '"DM Sans", ui-sans-serif, system-ui, sans-serif', google: 'DM+Sans' },
  'ibm-plex-sans': { title: 'IBM Plex Sans', stack: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif', google: 'IBM+Plex+Sans' },
  manrope: { title: 'Manrope', stack: '"Manrope", ui-sans-serif, system-ui, sans-serif', google: 'Manrope' },
}

const BASE_RADII = [0.375, 0.5, 0.625, 0.875]

type Oklch = [number, number, number]

/** sRGB hexadécimal → OKLCH (Björn Ottosson). */
export function hexToOklch(hex: string): Oklch {
  const value = parseInt(hex.replace('#', ''), 16)
  const linear = (c: number) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  const r = linear((value >> 16) & 255)
  const g = linear((value >> 8) & 255)
  const b = linear(value & 255)
  const l = Math.cbrt(0.4122214708 * r + 0.5363015719 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const H = (Math.atan2(B, A) * 180) / Math.PI
  return [L, Math.hypot(A, B), H < 0 ? H + 360 : H]
}

/** Luminance relative WCAG d'une couleur OKLCH (ramenée dans le gamut sRGB). */
function luminance([L, C, H]: Oklch): number {
  const h = (H * Math.PI) / 180
  const a = C * Math.cos(h)
  const b = C * Math.sin(h)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  return (
    0.2126 * clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
    0.7152 * clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
    0.0722 * clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  )
}

/** Rapport de contraste WCAG entre deux couleurs OKLCH. */
export function contrast(x: Oklch, y: Oklch): number {
  const a = luminance(x)
  const b = luminance(y)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const INK_LIGHT: Oklch = [0.985, 0, 0] // --neutral-25
const INK_DARK: Oklch = [0.205, 0, 0] // --neutral-900

/** Valeur sombre de la marque : un neutre s'inverse, une couleur s'éclaircit. */
function darkOf([L, C, H]: Oklch): Oklch {
  if (C < 0.03) return L < 0.5 ? [0.922, 0, H] : [0.32, 0, H]
  return [Math.min(0.84, Math.max(0.7, L + 0.15)), C * 0.85, H]
}

/** Texte posé sur la marque : blanc ou noir, celui qui contraste le plus. */
function inkOn(color: Oklch): Oklch {
  return contrast(color, INK_LIGHT) >= contrast(color, INK_DARK) ? INK_LIGHT : INK_DARK
}

/** Texte de marque sur sa teinte (`bg-brand/15`) : plus foncé en clair, plus clair en sombre. */
function strongOf([L, C, H]: Oklch, dark: boolean): Oklch {
  if (C < 0.03) return dark ? [0.922, 0, 0] : [0.205, 0, 0]
  return dark ? [0.86, C * 0.5, H] : [Math.min(L, 0.45), Math.min(C, 0.16), H]
}

const css = ([L, C, H]: Oklch) => `oklch(${+L.toFixed(3)} ${+C.toFixed(3)} ${Math.round(H)})`

export interface ThemeTokens {
  /** Tokens communs aux deux modes (`:root`). */
  root: Record<string, string>
  /** Tokens du mode clair (`:root, .light`). */
  light: Record<string, string>
  /** Tokens du mode sombre (`.dark`). */
  dark: Record<string, string>
  /** Contrastes à vérifier : texte sur la marque, focus sur le fond, en clair et en sombre. */
  checks: { label: string; light: number; dark: number; min: number }[]
}

/** Les tokens d'un thème, à partir de ses trois réglages. */
export function themeTokens(settings: ThemeSettings): ThemeTokens {
  const light = hexToOklch(settings.brand)
  const dark = darkOf(light)
  const root: Record<string, string> = {}
  BASE_RADII.forEach((r, i) => {
    root[`--radius-${i + 1}`] = `${+(r * settings.radius).toFixed(3)}rem`
  })
  const stack = THEME_FONTS[settings.font]?.stack
  if (stack) root['--font-family-brand'] = stack
  return {
    root,
    light: { '--brand': css(light), '--brand-foreground': css(inkOn(light)), '--brand-strong': css(strongOf(light, false)) },
    dark: { '--brand': css(dark), '--brand-foreground': css(inkOn(dark)), '--brand-strong': css(strongOf(dark, true)) },
    checks: [
      { label: 'Texte sur la marque', light: contrast(light, inkOn(light)), dark: contrast(dark, inkOn(dark)), min: 4.5 },
      { label: 'Focus sur le fond', light: contrast(light, [1, 0, 0]), dark: contrast(dark, [0.145, 0, 0]), min: 3 },
    ],
  }
}

/** Le thème en CSS, à poser après la feuille du design system. */
export function themeCss(settings: ThemeSettings): string {
  const { root, light, dark } = themeTokens(settings)
  const block = (selector: string, tokens: Record<string, string>) =>
    `${selector} {\n${Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`
  return [block(':root', root), block(':root,\n.light', light), block('.dark', dark)].join('\n\n')
}

/** Vrai si le thème est celui de tokens.css, sans rien à surcharger. */
export function isDefaultTheme(settings: ThemeSettings): boolean {
  return (
    settings.brand.toLowerCase() === DEFAULT_THEME.brand &&
    settings.radius === DEFAULT_THEME.radius &&
    settings.font === DEFAULT_THEME.font
  )
}

/** URL Google Fonts d'une police, ou `null` pour la police système. */
export function fontHref(font: string): string | null {
  const google = THEME_FONTS[font]?.google
  return google ? `https://fonts.googleapis.com/css2?family=${google}:wght@400;500;600;700&display=swap` : null
}

/** Les réglages du thème tels que la barre d'outils les garde (des chaînes). */
export function themeFromGlobals(globals: Record<string, unknown>): ThemeSettings {
  return {
    brand: typeof globals.brand === 'string' && /^#[0-9a-f]{6}$/i.test(globals.brand) ? globals.brand : DEFAULT_THEME.brand,
    radius: Number.isFinite(Number(globals.radius)) && globals.radius !== '' ? Number(globals.radius) : DEFAULT_THEME.radius,
    font: typeof globals.font === 'string' && globals.font in THEME_FONTS ? globals.font : DEFAULT_THEME.font,
  };
}
