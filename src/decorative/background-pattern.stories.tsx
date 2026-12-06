import type { Meta, StoryObj } from '@storybook/react-vite';
import { BackgroundPattern } from './background-pattern';

const meta = {
  title: 'Atomes/BackgroundPattern',
  component: BackgroundPattern,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['lines', 'complex-lines', 'grid-dots', 'dots', 'grid', 'dashes'],
      description: 'Pattern variant',
    },
    density: {
      control: 'select',
      options: ['sparse', 'normal', 'dense'],
      description: 'Pattern density',
    },
    opacity: {
      control: 'select',
      options: ['light', 'medium', 'strong'],
      description: 'Pattern opacity',
    },
    className: {
      control: 'text',
      description: 'Additional CSS classes',
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 400, height: 300 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BackgroundPattern>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Lines: Story = {
  args: {
    variant: 'lines',
    density: 'normal',
    opacity: 'medium',
  },
};

export const ComplexLines: Story = {
  args: {
    variant: 'complex-lines',
    density: 'normal',
    opacity: 'medium',
  },
};

export const GridDots: Story = {
  args: {
    variant: 'grid-dots',
    density: 'normal',
    opacity: 'medium',
  },
};

export const Dots: Story = {
  args: {
    variant: 'dots',
    density: 'normal',
    opacity: 'medium',
  },
};

export const Grid: Story = {
  args: {
    variant: 'grid',
    density: 'normal',
    opacity: 'medium',
  },
};

export const Dashes: Story = {
  args: {
    variant: 'dashes',
    density: 'normal',
    opacity: 'medium',
  },
};

export const SparseLight: Story = {
  args: {
    variant: 'lines',
    density: 'sparse',
    opacity: 'light',
  },
};

export const DenseStrong: Story = {
  args: {
    variant: 'grid',
    density: 'dense',
    opacity: 'strong',
  },
};

export const WithChildren: Story = {
  args: {
    variant: 'dots',
    density: 'normal',
    opacity: 'light',
    children: (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          fontSize: 18,
          fontWeight: 600,
        }}
      >
        Content over pattern
      </div>
    ),
  },
};
