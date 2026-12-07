import type * as React from 'react';
import type { Preview } from '@storybook/react-vite';
import './preview.css';

/**
 * Les deux modes côte à côte : chaque moitié porte `.light` ou `.dark`, que les
 * tokens et la variante `dark:` savent lire sur n'importe quel ancêtre. Les
 * fenêtres, menus et toasts s'ouvrent dans <body>, hors des deux moitiés : ils
 * restent en clair, choisir « Sombre » pour les voir en sombre.
 */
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
  },
  initialGlobals: { theme: 'side-by-side' },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme;
      document.documentElement.classList.toggle('dark', theme === 'dark');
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
          // Du plus élémentaire au plus composé, plutôt qu'alphabétique.
          ['Couleurs', 'Typographie', 'Espacements', 'Rayons', 'Ombres', 'Effets', 'Animations', 'Breakpoints', 'Iconographie'],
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
