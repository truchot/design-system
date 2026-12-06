import type { Meta, StoryObj } from '@storybook/react-vite';
import { InitialsAvatar, AvatarGroup } from './initials-avatar';

const meta = {
  title: 'Atomes/InitialsAvatar',
  component: InitialsAvatar,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
  },
  args: {
    name: 'Jean Dupont',
    size: 'md',
  },
} satisfies Meta<typeof InitialsAvatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <InitialsAvatar name="Jean Dupont" size="sm" />
      <InitialsAvatar name="Jean Dupont" size="md" />
      <InitialsAvatar name="Jean Dupont" size="lg" />
      <InitialsAvatar name="Jean Dupont" size="xl" />
    </div>
  ),
};

export const Fallbacks: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <InitialsAvatar name="Jean Dupont" tooltip="Jean Dupont" />
      <InitialsAvatar name="Marie" tooltip="Marie" />
      <InitialsAvatar fallback="jean@example.com" tooltip="jean@example.com" />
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
