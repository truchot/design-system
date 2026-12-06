import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { StarRating } from './star-rating';

const meta = {
  title: 'Atomes/StarRating',
  component: StarRating,
  tags: ['autodocs'],
  args: {
    value: 3,
    max: 5,
  },
} satisfies Meta<typeof StarRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState(3);
    return <StarRating value={value} onChange={setValue} showValue />;
  },
};

export const ReadOnly: Story = {
  args: { value: 4, readOnly: true, showValue: true },
};

export const Disabled: Story = {
  args: { value: 2, disabled: true },
};

export const ColorVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground w-32 text-xs">warning</span>
        <StarRating value={5} readOnly />
      </div>
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground w-32 text-xs">rose-mauve</span>
        <StarRating value={5} readOnly colorVariant="rose-mauve" />
      </div>
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground w-32 text-xs">mauve-lavande</span>
        <StarRating value={5} readOnly colorVariant="mauve-lavande" />
      </div>
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground w-32 text-xs">mint-sky</span>
        <StarRating value={5} readOnly colorVariant="mint-sky" />
      </div>
    </div>
  ),
};

export const Max10: Story = {
  render: () => {
    const [value, setValue] = useState(7);
    return <StarRating value={value} max={10} onChange={setValue} showValue />;
  },
};
