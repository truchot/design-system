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
