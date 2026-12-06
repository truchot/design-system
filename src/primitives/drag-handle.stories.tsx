import type { Meta, StoryObj } from '@storybook/react-vite';
import { DragHandle } from './drag-handle';

const meta = {
  title: 'Atomes/DragHandle',
  component: DragHandle,
  tags: ['autodocs'],
  args: {
    label: 'Réordonner',
  },
} satisfies Meta<typeof DragHandle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  args: { orientation: 'vertical' },
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
};

export const InRow: Story = {
  render: () => (
    <div className="flex w-72 items-center gap-2 rounded-md border p-3">
      <DragHandle label="Réordonner le champ" />
      <span className="text-sm">Champ « Adresse e-mail »</span>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
};
