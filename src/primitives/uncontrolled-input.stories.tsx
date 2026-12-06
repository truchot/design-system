import type { Meta, StoryObj } from '@storybook/react-vite';
import { UncontrolledInput } from './uncontrolled-input';

const meta = {
  title: 'Atomes/UncontrolledInput',
  component: UncontrolledInput,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof UncontrolledInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: 'Saisir du texte…',
    className: 'w-64',
  },
};

export const WithDefaultValue: Story = {
  args: {
    defaultValue: 'Valeur par défaut',
    className: 'w-64',
  },
};

export const Disabled: Story = {
  args: {
    defaultValue: 'Lecture seule',
    disabled: true,
    className: 'w-64',
  },
};
