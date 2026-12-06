import type { Meta, StoryObj } from '@storybook/react-vite';
import { DashboardPreviewBackground } from './dashboard-preview-background';

const meta = {
  title: 'Atomes/DashboardPreviewBackground',
  component: DashboardPreviewBackground,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DashboardPreviewBackground>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Gradient background seul */
export const Default: Story = {
  render: () => (
    <div className="h-[600px] p-6">
      <DashboardPreviewBackground className="w-full h-full" />
    </div>
  ),
};

/** Avec contenu enfant (placeholder dashboard) */
export const WithChildren: Story = {
  render: () => (
    <div className="h-[600px] p-6">
      <DashboardPreviewBackground className="w-full h-full" filterId="filter0_f_story">
        <div className="w-full h-full border-10 border-white/20 rounded-2xl bg-white/10 flex items-center justify-center">
          <span className="text-white/50 text-sm">Dashboard Preview</span>
        </div>
      </DashboardPreviewBackground>
    </div>
  ),
};

/** Deux instances côte à côte (filter ID unique pour éviter les collisions) */
export const MultipleInstances: Story = {
  render: () => (
    <div className="h-[400px] p-6 flex gap-6">
      <DashboardPreviewBackground className="flex-1 h-full" filterId="filter_instance_a">
        <div className="w-full h-full border-4 border-white/20 rounded-xl bg-white/10 flex items-center justify-center">
          <span className="text-white/50 text-xs">Instance A</span>
        </div>
      </DashboardPreviewBackground>
      <DashboardPreviewBackground className="flex-1 h-full" filterId="filter_instance_b">
        <div className="w-full h-full border-4 border-white/20 rounded-xl bg-white/10 flex items-center justify-center">
          <span className="text-white/50 text-xs">Instance B</span>
        </div>
      </DashboardPreviewBackground>
    </div>
  ),
};
