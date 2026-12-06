import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold } from '../icons';
import { Toggle } from './toggle';

const meta = {
  title: 'Atomes/Toggle',
  component: Toggle,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline'],
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg'],
    },
    pressed: {
      control: 'boolean',
    },
    disabled: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    'aria-label': 'Toggle bold',
  },
  render: (args) => (
    <Toggle {...args}>
      <Bold />
    </Toggle>
  ),
};

export const Pressed: Story = {
  args: {
    pressed: true,
    'aria-label': 'Toggle bold',
  },
  render: (args) => (
    <Toggle {...args}>
      <Bold />
    </Toggle>
  ),
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    'aria-label': 'Toggle bold',
  },
  render: (args) => (
    <Toggle {...args}>
      <Bold />
    </Toggle>
  ),
};
