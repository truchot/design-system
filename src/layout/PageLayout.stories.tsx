import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageLayout } from './PageLayout';

const meta = {
  title: 'Templates/PageLayout',
  component: PageLayout,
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
} satisfies Meta<typeof PageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <div style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1rem' }}>
          Page Content
        </h1>
        <p style={{ color: '#6b7280' }}>
          This content is wrapped inside a PageLayout component providing the
          base page structure with flex column layout and background color.
        </p>
      </div>
    ),
  },
};

export const WithCustomClass: Story = {
  args: {
    className: 'min-h-[400px]',
    children: (
      <div style={{ padding: '2rem' }}>
        <p>PageLayout with a custom min-height class applied.</p>
      </div>
    ),
  },
};
