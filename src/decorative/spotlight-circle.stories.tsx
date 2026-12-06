import type { Meta, StoryObj } from '@storybook/react-vite';
import { SpotlightCircle } from './spotlight-circle';

const meta = {
  title: 'Atomes/SpotlightCircle',
  component: SpotlightCircle,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="flex overflow-hidden bg-background" style={{ width: 800, height: 500 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SpotlightCircle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <h2 className="text-2xl font-medium">Connectez vos applications à Acme</h2>
        <p className="max-w-xl text-balance">Un contenu centré dans le disque blanc.</p>
      </>
    ),
  },
};
