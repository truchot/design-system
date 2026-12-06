import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchInput } from './search-input';

const meta = {
  title: 'Molécules/SearchInput',
  component: SearchInput,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Placeholder par défaut */
export const Default: Story = {
  args: {
    placeholder: 'Rechercher...',
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};

/** Avec placeholder contextuel */
export const WithPlaceholder: Story = {
  args: {
    placeholder: 'Rechercher un dossier...',
    wrapperClassName: 'max-w-sm',
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};

/** Avec valeur pré-remplie */
export const WithValue: Story = {
  args: {
    defaultValue: 'React',
    placeholder: 'Rechercher un dossier...',
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};

/**
 * État de chargement — l'icône Search est remplacée par un loader animé
 * (LoaderCircle + animate-spin) pendant la recherche asynchrone.
 */
export const Loading: Story = {
  args: {
    placeholder: 'Recherche en cours...',
    isLoading: true,
    defaultValue: 'Formation',
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};

/** Désactivé */
export const Disabled: Story = {
  args: {
    placeholder: 'Recherche désactivée',
    disabled: true,
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};
