/**
 * Les tokens tels que le CSS les déclare, pour les pages « Tokens » de Storybook.
 *
 * Les pages lisent les feuilles de style elles-mêmes plutôt qu'une recopie en
 * TypeScript : une recopie dérive sans que rien ne le signale (celle qui
 * précédait ignorait les tons success/warning/info/brand et gardait les ombres
 * de Tailwind 3). Ici, un token ajouté, retiré ou modifié dans le CSS apparaît
 * tel quel à la page suivante.
 *
 * Ordre de résolution, du plus faible au plus fort, comme dans la cascade :
 * 1. le thème par défaut de Tailwind (`tailwindcss/theme.css`) ;
 * 2. `css/tokens.css` (`:root` pour le thème clair, `.dark` pour le sombre) ;
 * 3. `css/theme.css` (`@theme inline`), qui remplace certaines valeurs de
 *    Tailwind (`--font-sans`, `--radius-*`) et branche les couleurs du design system sur
 *    les utilitaires (`--color-brand` → `bg-brand`).
 *
 * Module réservé à Storybook : l'import `?raw` n'existe que sous Vite, il ne
 * doit jamais rejoindre le barrel du design system.
 */
import tailwindTheme from 'tailwindcss/theme.css?raw';
import owlicTokens from '../../css/tokens.css?raw';
import owlicTheme from '../../css/theme.css?raw';

export type TokenSource = 'owlic' | 'tailwind';

export interface CssToken {
  /** Nom sans les deux tirets : `brand`, `color-purple-600`, `text-sm`. */
  name: string;
  /** Valeur déclarée pour le thème clair (ou sans thème). */
  value: string;
  /** Valeur redéfinie sous `.dark`, quand le thème sombre en déclare une. */
  dark?: string;
  /** Qui fixe la valeur retenue : le design system, ou le défaut de Tailwind. */
  source: TokenSource;
  /** Feuille qui fixe la valeur retenue. */
  file: 'tailwindcss/theme.css' | 'css/tokens.css' | 'css/theme.css';
}

interface Declaration {
  name: string;
  value: string;
  /** Sélecteurs ou at-rules englobants, du plus externe au plus interne. */
  context: string[];
}

/** Déclarations de propriétés personnalisées (`--x: …;`) d'une feuille. */
function readDeclarations(css: string): Declaration[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const declarations: Declaration[] = [];
  const context: string[] = [];
  let buffer = '';

  const flush = () => {
    const match = /^\s*--([\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(buffer);
    if (match) {
      declarations.push({
        name: match[1],
        value: match[2].replace(/\s+/g, ' '),
        context: [...context],
      });
    }
    buffer = '';
  };

  for (const char of text) {
    if (char === '{') {
      context.push(buffer.trim());
      buffer = '';
    } else if (char === '}') {
      flush();
      context.pop();
    } else if (char === ';') {
      flush();
    } else {
      buffer += char;
    }
  }
  return declarations;
}

function buildRegistry(): Map<string, CssToken> {
  const registry = new Map<string, CssToken>();

  // 1. Défauts Tailwind. Le bloc `reference` ne contient que des alias
  //    dépréciés que Tailwind n'émet jamais.
  for (const { name, value, context } of readDeclarations(tailwindTheme)) {
    if (context.some((c) => c.includes('reference'))) continue;
    registry.set(name, { name, value, source: 'tailwind', file: 'tailwindcss/theme.css' });
  }

  // 2. Tokens du design system. `@property` enregistre une variable, il n'en déclare pas.
  for (const { name, value, context } of readDeclarations(owlicTokens)) {
    // `:root, .light` déclare le thème clair : un sélecteur se lit élément par élément.
    const selectors = (context[context.length - 1] ?? '').split(',').map((part) => part.trim());
    const selector = selectors.includes(':root') ? ':root' : selectors.join(',');
    if (selector === '.dark') {
      const token = registry.get(name);
      if (token) token.dark = value;
      continue;
    }
    if (selector !== ':root') continue;
    const previous = registry.get(name);
    registry.set(name, { name, value, dark: previous?.dark, source: 'owlic', file: 'css/tokens.css' });
  }

  // 3. Thème du design system : surcharges des défauts et branchements sur les utilitaires.
  //    `initial` retire un défaut de Tailwind : le token n'existe plus.
  for (const { name, value } of readDeclarations(owlicTheme)) {
    if (value === 'initial') {
      registry.delete(name);
      continue;
    }
    registry.set(name, { name, value, source: 'owlic', file: 'css/theme.css' });
  }

  return registry;
}

export const cssTokens: ReadonlyMap<string, CssToken> = buildRegistry();

/** Tokens dont le nom commence par `prefix`, dans l'ordre de déclaration. */
export function tokensWithPrefix(prefix: string): CssToken[] {
  return [...cssTokens.values()].filter((token) => token.name.startsWith(prefix));
}

/** `1rem` → 16 ; `640px` → 640. Renvoie `undefined` pour toute autre unité. */
export function toPixels(value: string): number | undefined {
  const match = /^(-?[\d.]+)(rem|px)$/.exec(value.trim());
  if (!match) return undefined;
  const amount = Number(match[1]);
  return match[2] === 'rem' ? amount * 16 : amount;
}
