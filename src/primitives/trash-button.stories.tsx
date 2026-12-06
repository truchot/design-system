import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrashButton } from './trash-button';

const meta = {
  title: 'Molécules/TrashButton',
  component: TrashButton,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof TrashButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const IconOnly: Story = {
  args: {},
};

export const WithLabel: Story = {
  args: {
    children: 'Supprimer',
  },
};

export const LinkVariant: Story = {
  args: {
    variant: 'link',
    children: "Supprimer l'élément",
  },
};
