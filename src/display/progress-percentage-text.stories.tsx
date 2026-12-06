import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressPercentageText } from './progress-percentage-text';

const meta = {
  title: 'Atomes/ProgressPercentageText',
  component: ProgressPercentageText,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof ProgressPercentageText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ZeroPercent: Story = { args: { progress: 0 } };
export const HalfDone: Story = { args: { progress: 50 } };
export const Complete: Story = { args: { progress: 100 } };
export const UndefinedValue: Story = { args: { progress: undefined } };
