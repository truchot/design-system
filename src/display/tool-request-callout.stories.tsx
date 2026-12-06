import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToolRequestCallout } from './tool-request-callout';

/** Sur mobile (sous `sm`), « Faire une demande » passe à la ligne sous le texte. */
const meta = {
  title: 'Molécules/ToolRequestCallout',
  component: ToolRequestCallout,
  tags: ['autodocs'],
  args: { onRequest: () => {} },
} satisfies Meta<typeof ToolRequestCallout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
