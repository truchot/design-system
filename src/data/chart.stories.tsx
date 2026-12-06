import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bar, BarChart, Line, LineChart, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from './chart';

const meta = {
  title: 'Organismes/Chart',
  component: ChartContainer,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const barData = [
  { month: 'Jan', formations: 12, participants: 48 },
  { month: 'Fév', formations: 15, participants: 60 },
  { month: 'Mar', formations: 8, participants: 32 },
  { month: 'Avr', formations: 22, participants: 88 },
  { month: 'Mai', formations: 18, participants: 72 },
  { month: 'Jun', formations: 25, participants: 100 },
];

const barConfig: ChartConfig = {
  formations: {
    label: 'Formations',
    color: '#10b981',
  },
  participants: {
    label: 'Participants',
    color: '#3b82f6',
  },
};

export const BarChartExample: Story = {
  render: () => (
    <div className="w-[500px]">
      <ChartContainer config={barConfig}>
        <BarChart data={barData}>
          <XAxis dataKey="month" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="formations" fill="var(--color-formations)" radius={4} />
          <Bar dataKey="participants" fill="var(--color-participants)" radius={4} />
        </BarChart>
      </ChartContainer>
    </div>
  ),
};

const lineData = [
  { month: 'Jan', taux: 65 },
  { month: 'Fév', taux: 72 },
  { month: 'Mar', taux: 68 },
  { month: 'Avr', taux: 85 },
  { month: 'Mai', taux: 90 },
  { month: 'Jun', taux: 95 },
];

const lineConfig: ChartConfig = {
  taux: {
    label: 'Taux de complétion',
    color: '#10b981',
  },
};

export const LineChartExample: Story = {
  render: () => (
    <div className="w-[500px]">
      <ChartContainer config={lineConfig}>
        <LineChart data={lineData}>
          <XAxis dataKey="month" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line
            type="monotone"
            dataKey="taux"
            stroke="var(--color-taux)"
            strokeWidth={2}
            dot={{ fill: 'var(--color-taux)' }}
          />
        </LineChart>
      </ChartContainer>
    </div>
  ),
};
