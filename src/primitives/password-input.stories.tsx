import type { Meta, StoryObj } from '@storybook/react-vite';
import { PasswordInput } from './password-input';

const meta = {
  title: 'Molécules/PasswordInput',
  component: PasswordInput,
  tags: ['autodocs'],
  args: {
    placeholder: 'Clé API…',
  },
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: (args) => (
    <div className="w-80 max-w-full">
      <PasswordInput {...args} />
    </div>
  ),
};

export const DefaultRevealed: Story = {
  render: () => (
    <div className="w-80 max-w-full">
      <PasswordInput defaultRevealed defaultValue="sk_live_1234567890" />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="w-80 max-w-full">
      <PasswordInput disabled defaultValue="sk_live_1234567890" />
    </div>
  ),
};
