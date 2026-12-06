import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadioGroup, RadioGroupItem } from './radio-group';

const meta = {
  title: 'Molécules/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
} satisfies Meta<typeof RadioGroup>;

export default meta;

export const Default: StoryObj = {
  render: () => (
    <RadioGroup value="option-1">
      <RadioGroupItem value="option-1">Option One</RadioGroupItem>
      <RadioGroupItem value="option-2">Option Two</RadioGroupItem>
      <RadioGroupItem value="option-3">Option Three</RadioGroupItem>
    </RadioGroup>
  ),
};
