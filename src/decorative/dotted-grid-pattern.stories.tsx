import type { Meta, StoryObj } from '@storybook/react-vite';
import { DottedGridPattern } from './dotted-grid-pattern';

const meta = {
  title: 'Atomes/DottedGridPattern',
  component: DottedGridPattern,
  tags: ['autodocs'],
  argTypes: {
    patternSize: {
      control: { type: 'range', min: 10, max: 60, step: 5 },
      description: 'Size of the repeating pattern tile in pixels',
    },
    strokeColor: {
      control: 'color',
      description: 'Stroke color for the grid lines',
    },
    backgroundColor: {
      control: 'color',
      description: 'Background fill color',
    },
    strokeWidth: {
      control: { type: 'range', min: 0.5, max: 4, step: 0.5 },
      description: 'Width of the grid strokes',
    },
    dashArray: {
      control: 'text',
      description: 'SVG stroke-dasharray value (e.g. "4,8")',
    },
    withMask: {
      control: 'boolean',
      description: 'Apply a fade-out gradient mask at the bottom',
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 400, height: 300 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DottedGridPattern>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const WithoutMask: Story = {
  args: {
    withMask: false,
  },
};

export const LargePattern: Story = {
  args: {
    patternSize: 50,
    strokeWidth: 2,
    dashArray: '6,12',
  },
};

export const SmallDensePattern: Story = {
  args: {
    patternSize: 12,
    strokeWidth: 0.5,
    dashArray: '2,4',
  },
};

export const CustomColors: Story = {
  args: {
    strokeColor: '#a78bfa',
    backgroundColor: '#faf5ff',
    withMask: false,
  },
};
