import type { Meta, StoryObj } from '@storybook/react-vite';
import { SegmentedProgressBar } from './segmented-progress-bar';

const meta = {
  title: 'Molécules/SegmentedProgressBar',
  component: SegmentedProgressBar,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <div className="w-64">
      <SegmentedProgressBar progress={60} />
    </div>
  ),
};

export const Complete: Story = {
  render: () => (
    <div className="w-64">
      <SegmentedProgressBar progress={100} />
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <div className="w-64">
      <SegmentedProgressBar progress={0} />
    </div>
  ),
};

export const TextOnRight: Story = {
  render: () => (
    <div className="w-64">
      <SegmentedProgressBar progress={45} position="right" />
    </div>
  ),
};

export const WithoutText: Story = {
  render: () => (
    <div className="w-64">
      <SegmentedProgressBar progress={75} showText={false} />
    </div>
  ),
};

export const FiveSegments: Story = {
  render: () => (
    <div className="w-64">
      <SegmentedProgressBar progress={40} segments={5} />
    </div>
  ),
};
