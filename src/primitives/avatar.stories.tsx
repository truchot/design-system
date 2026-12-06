import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, AvatarGroup } from './avatar';

const meta = {
  title: 'Atomes/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    shape: { control: 'inline-radio', options: ['circle', 'rounded'] },
  },
  args: {
    name: 'Jean Dupont',
    size: 'md',
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Jean Dupont" size="sm" />
      <Avatar name="Jean Dupont" size="md" />
      <Avatar name="Jean Dupont" size="lg" />
      <Avatar name="Jean Dupont" size="xl" />
    </div>
  ),
};

export const Fallbacks: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Jean Dupont" tooltip="Jean Dupont" />
      <Avatar name="Marie" tooltip="Marie" />
      <Avatar fallback="jean@example.com" tooltip="jean@example.com" />
    </div>
  ),
};

export const Shapes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Jean Dupont" size="lg" />
      <Avatar name="Jean Dupont" size="lg" shape="rounded" />
    </div>
  ),
};

export const WithImage: Story = {
  args: {
    name: 'Jean Dupont',
    src: 'https://i.pravatar.cc/80?img=12',
    size: 'lg',
  },
};

const people = [
  { name: 'Jean Dupont' },
  { name: 'Marie Curie' },
  { name: 'Paul Martin' },
  { name: 'Sophie Bernard' },
  { name: 'Luc Petit' },
  { name: 'Emma Roux' },
  { name: 'Noah Girard' },
];

export const Group: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <AvatarGroup items={people} />
      <AvatarGroup
        items={people}
        max={4}
        overflowTooltip={(n) => `${n} autre${n > 1 ? 's' : ''} bénéficiaire${n > 1 ? 's' : ''}`}
      />
      <AvatarGroup items={people} max={3} size="lg" />
    </div>
  ),
};
