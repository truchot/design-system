import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressSegments } from './progress-segments';

const meta = {
  title: 'Atomes/ProgressSegments',
  component: ProgressSegments,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    progress: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    segments: { control: { type: 'range', min: 3, max: 12, step: 1 } },
  },
} satisfies Meta<typeof ProgressSegments>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { args: { progress: 0 } };
export const Partial: Story = { args: { progress: 43 } };
export const Complete: Story = { args: { progress: 100 } };
export const FiveSegments: Story = { args: { progress: 60, segments: 5 } };
