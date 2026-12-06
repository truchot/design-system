import type { Preview } from '@storybook/react-vite';
import './preview.css';

const preview: Preview = {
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
          'Éditeurs',
          [
            'Briques',
            ['Barre d’outils', 'Bouton d’outil', 'Segments de la barre', 'Barre flottante', 'Menu des variables', 'Raccourci clavier'],
            'Éditeur d’e-mails',
            ['Éditeur complet', 'Thème du gabarit', 'Barre d’outils', 'Lien', 'Bouton', 'Image', 'Cible d’un lien', 'Objet'],
            'Éditeur de documents',
            ['Éditeur complet', 'Barre d’outils', 'Blocs', 'Formules'],
          ],
          'Templates',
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
