import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormError } from './form-error';

const meta = {
  title: 'Atomes/FormError',
  component: FormError,
  tags: ['autodocs'],
  argTypes: {
    errors: {
      control: 'object',
      description: 'Array of error messages to display',
    },
    className: {
      control: 'text',
      description: 'Additional CSS classes',
    },
  },
} satisfies Meta<typeof FormError>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleError: Story = {
  args: {
    errors: ['Ce champ est obligatoire'],
  },
};

export const MultipleErrors: Story = {
  args: {
    errors: [
      'Le mot de passe doit contenir au moins 8 caractères',
      'Le mot de passe doit contenir au moins une majuscule',
      'Le mot de passe doit contenir au moins un chiffre',
    ],
  },
};

export const NoErrors: Story = {
  args: {
    errors: [],
  },
};

export const Undefined: Story = {
  args: {
    errors: undefined,
  },
};

export const WithCustomClass: Story = {
  args: {
    errors: ['Adresse email invalide'],
    className: 'font-bold',
  },
};
