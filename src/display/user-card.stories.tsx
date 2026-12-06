import type { Meta, StoryObj } from '@storybook/react-vite';
import { UserCard } from './user-card';

const meta = {
  title: 'Molécules/UserCard',
  component: UserCard,
  tags: ['autodocs'],
} satisfies Meta<typeof UserCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithNameAndEmail: Story = {
  args: {
    user: {
      name: 'John Doe',
      email: 'john.doe@example.com',
    },
  },
};

export const WithAvatar: Story = {
  args: {
    user: {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      image: 'https://i.pravatar.cc/150?u=jane',
    },
  },
};

export const WithoutEmail: Story = {
  args: {
    user: {
      name: 'Bob Wilson',
      email: 'bob@example.com',
    },
    showEmail: false,
  },
};

export const SmallAvatar: Story = {
  args: {
    user: {
      name: 'Alice Brown',
      email: 'alice@example.com',
    },
    avatarSize: 'sm',
  },
};

export const LargeAvatar: Story = {
  args: {
    user: {
      name: 'Charlie Davis',
      email: 'charlie@example.com',
    },
    avatarSize: 'lg',
  },
};
