import type * as React from 'react';
import type { Preview } from '@storybook/react-vite';
import './preview.css';
import {
  DEFAULT_THEME,
  THEME_BRANDS,
  THEME_FONTS,
  THEME_RADII,
  fontHref,
  isDefaultTheme,
  themeCss,
  themeFromGlobals,
  type ThemeSettings,
} from '../src/tokens/_docs/theme-builder';

/**
 * Les deux modes côte à côte : chaque moitié porte `.light` ou `.dark`, que les
 * tokens et la variante `dark:` savent lire sur n'importe quel ancêtre.
 *
 * Les tooltips, menus, fenêtres et toasts s'ouvrent dans un portail sous <body>,
 * hors des deux moitiés. Pour qu'ils prennent le mode de la moitié d'où ils
 * viennent, on retient la moitié du dernier survol, clic ou focus, et on pose
 * `.light` ou `.dark` sur chaque portail ajouté à <body>.
 */
let sideBySide = false;
let lastHalf: 'light' | 'dark' = 'light';

if (typeof document !== 'undefined') {
  const track = (e: Event) => {
    const el = e.target instanceof Element ? e.target : null;
    const half = el?.closest('.sb-side-by-side > .light, .sb-side-by-side > .dark');
    if (half) lastHalf = half.classList.contains('dark') ? 'dark' : 'light';
  };
  for (const type of ['pointerover', 'pointerdown', 'focusin']) {
    document.addEventListener(type, track, true);
  }
  new MutationObserver((records) => {
    if (!sideBySide) return;
    for (const r of records) {
      for (const node of r.addedNodes) {
        if (!(node instanceof HTMLElement) || node.id === 'storybook-root' || node.tagName === 'SCRIPT') continue;
        node.classList.remove('light', 'dark');
        node.classList.add(lastHalf);
      }
    }
  }).observe(document.body, { childList: true });
}

/**
 * Thème du theme builder : marque, arrondi et police, choisis dans la barre
 * d'outils ou sur la page « Tokens/Theme builder ». Ses tokens sont écrits
 * dans une feuille ajoutée en fin de <head> : à sélecteurs égaux
 * (`:root, .light`, `.dark`), elle l'emporte sur tokens.css, y compris dans
 * les moitiés côte à côte et les portails qui portent `.light` ou `.dark`.
 */
function applyTheme(settings: ThemeSettings) {
  if (typeof document === 'undefined') return;
  let style = document.getElementById('sb-theme-builder') as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = 'sb-theme-builder';
  }
  // Toujours en dernier, après les feuilles que Vite injecte en cours de route.
  document.head.appendChild(style);
  style.textContent = isDefaultTheme(settings) ? '' : themeCss(settings);
  const href = fontHref(settings.font);
  let link = document.getElementById('sb-theme-font') as HTMLLinkElement | null;
  if (href) {
    if (!link) {
      link = document.createElement('link');
      link.id = 'sb-theme-font';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== href) link.href = href;
  }
}

function SideBySide({ children }: { children: () => React.ReactNode }) {
  return (
    <div className="sb-side-by-side">
      <div className="light">{children()}</div>
      <div className="dark">{children()}</div>
    </div>
  );
}

const preview: Preview = {
  // Clair, sombre ou les deux côte à côte, depuis la barre d'outils. En clair ou
  // en sombre, `.dark` est posé sur <html>, comme dans une application.
  globalTypes: {
    theme: {
      description: 'Mode clair ou sombre',
      toolbar: {
        title: 'Mode',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Clair', icon: 'sun' },
          { value: 'dark', title: 'Sombre', icon: 'moon' },
          { value: 'side-by-side', title: 'Côte à côte', icon: 'sidebyside' },
        ],
        dynamicTitle: true,
      },
    },
    brand: {
      description: 'Theme builder : couleur de marque',
      toolbar: {
        title: 'Marque',
        icon: 'paintbrush',
        items: THEME_BRANDS.map(({ value, title }) => ({ value, title })),
        dynamicTitle: true,
      },
    },
    radius: {
      description: 'Theme builder : arrondi',
      toolbar: {
        title: 'Arrondi',
        icon: 'component',
        items: THEME_RADII.map(({ value, title }) => ({ value: String(value), title })),
        dynamicTitle: true,
      },
    },
    font: {
      description: 'Theme builder : police',
      toolbar: {
        title: 'Police',
        icon: 'paragraph',
        items: Object.entries(THEME_FONTS).map(([value, { title }]) => ({ value, title })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'side-by-side',
    brand: DEFAULT_THEME.brand,
    radius: String(DEFAULT_THEME.radius),
    font: DEFAULT_THEME.font,
  },
  decorators: [
    (Story, context) => {
      applyTheme(themeFromGlobals(context.globals));
      const theme = context.globals.theme;
      document.documentElement.classList.toggle('dark', theme === 'dark');
      sideBySide = theme === 'side-by-side';
      if (theme !== 'side-by-side') return <Story />;
      return <SideBySide>{() => <Story />}</SideBySide>;
    },
  ],
  parameters: {
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Introduction',
          'Tokens',
          // Le theme builder d'abord, puis du plus élémentaire au plus composé.
          ['Theme builder', 'Couleurs', 'Typographie', 'Espacements', 'Rayons', 'Ombres', 'Effets', 'Animations', 'Breakpoints', 'Iconographie'],
          'Atomes',
          'Molécules',
          'Organismes',
          [
            '*',
            // Les éditeurs sont des organismes qu'une page accueille : un dossier en fin de liste.
            'Éditeurs',
            [
              'Briques',
              ['Barre d’outils', 'Bouton d’outil', 'Segments de la barre', 'Barre flottante', 'Menu des variables', 'Raccourci clavier'],
              'Éditeur d’e-mails',
              ['Éditeur complet', 'Thème du gabarit', 'Barre d’outils', 'Lien', 'Bouton', 'Image', 'Cible d’un lien', 'Objet'],
              'Éditeur de documents',
              ['Éditeur complet', 'Barre d’outils', 'Blocs', 'Formules'],
            ],
          ],
          'Templates',
          'Pages',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: 'centered',
  },
};

export default preview;
