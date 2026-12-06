import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../primitives/button';
import { PageHeader } from './PageHeader';

const meta = {
  title: 'Templates/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Header title text',
    },
    className: {
      control: 'text',
      description: 'Additional CSS classes',
    },
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Tableau de bord',
  },
};

export const WithActions: Story = {
  args: {
    title: 'Formateurs',
    children: (
      <div className="flex gap-2">
        <Button variant="outline">Exporter</Button>
        <Button>Ajouter un formateur</Button>
      </div>
    ),
  },
};

export const LongTitle: Story = {
  args: {
    title: 'Gestion des programmes de formation et certifications Qualiopi',
  },
};
