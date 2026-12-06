import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton, CardSkeleton } from './skeleton';

const meta = {
  title: 'Atomes/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    className: 'h-4 w-[250px]',
  },
};

export const Card: Story = {
  render: () => <CardSkeleton />,
};
