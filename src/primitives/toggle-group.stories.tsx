import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight } from '../icons';
import { ToggleGroup, ToggleGroupItem } from './toggle-group';

const meta = {
  title: 'Molécules/ToggleGroup',
  component: ToggleGroup,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Multiple: Story = {
  render: () => (
    <ToggleGroup type="multiple" variant="outline">
      <ToggleGroupItem value="bold" aria-label="Gras">
        <Bold className="size-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italique">
        <Italic className="size-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Souligné">
        <Underline className="size-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Single: Story = {
  render: () => (
    <ToggleGroup type="single" defaultValue="center" variant="outline">
      <ToggleGroupItem value="left" aria-label="Aligner à gauche">
        <AlignLeft className="size-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Centrer">
        <AlignCenter className="size-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Aligner à droite">
        <AlignRight className="size-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const SmallSize: Story = {
  render: () => (
    <ToggleGroup type="multiple" variant="outline" size="sm">
      <ToggleGroupItem value="bold" aria-label="Gras">
        <Bold className="size-3" />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italique">
        <Italic className="size-3" />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Souligné">
        <Underline className="size-3" />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};
