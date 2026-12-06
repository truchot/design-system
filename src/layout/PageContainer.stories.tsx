import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardContent } from '../display/card';
import { PageContainer } from './PageContainer';

const meta = {
  title: 'Templates/PageContainer',
  component: PageContainer,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    className: {
      control: 'text',
      description: 'Additional CSS classes',
    },
  },
} satisfies Meta<typeof PageContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
          Section Title
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          This content is wrapped inside a PageContainer which applies
          standardised padding (px-4 py-6 lg:px-6, matching PageHeader) and flex-1 for filling available space.
        </p>
        <Card>
          <CardContent>Example card content</CardContent>
        </Card>
      </div>
    ),
  },
};

export const WithCustomClass: Story = {
  args: {
    className: 'bg-gray-50',
    children: (
      <p>PageContainer with a custom background class.</p>
    ),
  },
};
