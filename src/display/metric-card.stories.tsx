import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  GraduationCap,
  Users,
  TrendingUp,
  DollarSign,
} from '../icons';
import { MetricCard } from './metric-card';

const meta = {
  title: 'Molécules/MetricCard',
  component: MetricCard,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  args: {
    title: 'Formations actives',
    value: '42',
    icon: GraduationCap,
  },
  decorators: [(Story) => <div className="w-64"><Story /></div>],
};

export const WithTrendUp: Story = {
  args: {
    title: 'Participants',
    value: '1 248',
    icon: Users,
    trend: '+12.5% par rapport au mois dernier',
    trendColor: 'green',
  },
  decorators: [(Story) => <div className="w-64"><Story /></div>],
};

export const WithTrendDown: Story = {
  args: {
    title: "Taux d'abandon",
    value: '8.2%',
    icon: TrendingUp,
    trend: '-2.1% par rapport au mois dernier',
    trendColor: 'red',
  },
  decorators: [(Story) => <div className="w-64"><Story /></div>],
};

export const DashboardGrid: Story = {
  render: () => (
    <div className="grid w-[600px] grid-cols-2 gap-4">
      <MetricCard
        title="Formations actives"
        value="42"
        icon={GraduationCap}
        trend="+5 ce mois"
        trendColor="green"
      />
      <MetricCard
        title="Participants"
        value="1 248"
        icon={Users}
        trend="+12.5%"
        trendColor="green"
      />
      <MetricCard
        title="Chiffre d'affaires"
        value="84 500 €"
        icon={DollarSign}
        trend="+8.2%"
        trendColor="green"
      />
      <MetricCard
        title="Taux de complétion"
        value="94.2%"
        icon={TrendingUp}
        trend="+1.2%"
        trendColor="green"
      />
    </div>
  ),
};
