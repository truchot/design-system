import type { Meta, StoryObj } from '@storybook/react-vite';
import { SectionHeader } from './section-header';

const meta = {
  title: 'Molécules/SectionHeader',
  component: SectionHeader,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof SectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Avec badge de progression (cas standard) */
export const WithBadge: Story = {
  args: {
    title: 'Préparer sa formation',
    completedCount: 3,
    totalCount: 7,
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};

/** Sans badge (pas de counts fournis) */
export const WithoutBadge: Story = {
  args: {
    title: 'Informations générales',
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};

/** 100% complété */
export const AllCompleted: Story = {
  args: {
    title: 'Dispenser sa formation',
    completedCount: 3,
    totalCount: 3,
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};

/** 0/0 — section vide */
export const ZeroOfZero: Story = {
  args: {
    title: "S'améliorer en continu",
    completedCount: 0,
    totalCount: 0,
  },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
};
