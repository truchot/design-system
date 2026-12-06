import type { Meta, StoryObj } from '@storybook/react-vite';
import { IntegrationCard } from './integration-card';
import { GoogleFavicon } from './google-favicon';
import { FileSignature } from '../icons';

const meta = {
  title: 'Molécules/IntegrationCard',
  component: IntegrationCard,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 340 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof IntegrationCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Intégration disponible et cliquable.
 */
export const Available: Story = {
  args: {
    name: 'EduSign',
    description: 'Solution de signature électronique dédiée à la formation',
    icon: (
      <GoogleFavicon
        url="https://edusign.fr"
        className="size-12 rounded-lg"
      />
    ),
    status: 'available',
  },
};

/**
 * Intégration configurée avec le badge vert "Configuré".
 */
export const Configured: Story = {
  args: {
    name: 'Documenso',
    description: 'Signature électronique open-source et conforme',
    icon: (
      <GoogleFavicon
        url="https://documenso.com"
        className="size-12 rounded-lg"
      />
    ),
    status: 'configured',
  },
};

/**
 * Intégration pas encore disponible — grisée avec cadenas.
 */
export const Unavailable: Story = {
  args: {
    name: 'YouSign',
    description: 'Signature électronique française conforme eIDAS',
    icon: (
      <GoogleFavicon
        url="https://yousign.com"
        className="size-12 rounded-lg grayscale opacity-50"
      />
    ),
    status: 'unavailable',
  },
};

/**
 * Fallback quand aucun favicon n'est disponible — utilise une icône Lucide.
 */
export const WithLucideIcon: Story = {
  args: {
    name: 'Autre outil',
    description: "Demander l'intégration d'un autre outil de signature",
    icon: <FileSignature className="size-12 text-muted-foreground" />,
    status: 'unavailable',
  },
};
