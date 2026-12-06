import type { Meta, StoryObj } from '@storybook/react-vite';
import { PricingSummaryCard, PricingSummarySection } from './pricing-summary';

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

const meta = {
  title: 'Molécules/PricingSummary',
  component: PricingSummaryCard,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CardVariant: Story = {
  args: {
    calculations: { subtotal: 1500, tva: 300, total: 1800 },
    formatCurrency,
    variant: 'card',
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};

export const SectionVariant: Story = {
  render: () => (
    <div className="w-80">
      <PricingSummarySection
        calculations={{ subtotal: 2500, tva: 500, total: 3000 }}
        formatCurrency={formatCurrency}
        heading="Détail du prix"
      />
    </div>
  ),
};

export const SmallAmount: Story = {
  args: {
    calculations: { subtotal: 49.99, tva: 10, total: 59.99 },
    formatCurrency,
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};
