import type { Meta, StoryObj } from '@storybook/react-vite';
import { CopyField } from './copy-field';

const meta = {
  title: 'Molécules/CopyField',
  component: CopyField,
  tags: ['autodocs'],
  args: {
    value: 'https://app.exemple.fr/api/agenda/7f3c9a2eQx1vB0kLmN4pRsT8.ics',
    'aria-label': "Lien d'abonnement",
  },
} satisfies Meta<typeof CopyField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: (args) => (
    <div className="w-96 max-w-full">
      <CopyField {...args} />
    </div>
  ),
};

export const EnPreparation: Story = {
  args: { value: '', placeholder: 'Préparation du lien…' },
  render: (args) => (
    <div className="w-96 max-w-full">
      <CopyField {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div className="w-96 max-w-full">
      <CopyField {...args} />
    </div>
  ),
};
