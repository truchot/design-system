import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CategorySidebar } from './category-sidebar';
import { CategorySelect } from './category-select';

const meta = {
  title: 'Molécules/CategorySidebar',
  component: CategorySidebar,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof CategorySidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

const sampleCategories = [
  { id: 'all', label: 'Tous' },
  { id: 'signature', label: 'Signature électronique' },
];

/**
 * Sidebar de catégories avec 2 items et le premier sélectionné.
 */
export const Default: Story = {
  args: {
    categories: sampleCategories,
    selectedId: 'all',
    onSelect: () => {},
  },
};

/**
 * Sidebar interactive avec changement de catégorie au clic.
 */
function InteractiveDemo() {
  const [selected, setSelected] = useState('all');
  return (
    <div className="border rounded-lg h-[300px]">
      <CategorySidebar
        categories={[
          { id: 'all', label: 'Tous' },
          { id: 'signature', label: 'Signature électronique' },
          { id: 'crm', label: 'CRM' },
          { id: 'lms', label: 'LMS' },
        ]}
        selectedId={selected}
        onSelect={setSelected}
      />
    </div>
  );
}

export const Interactive: Story = {
  args: {
    categories: sampleCategories,
    selectedId: 'all',
    onSelect: () => {},
  },
  render: () => <InteractiveDemo />,
};

/**
 * Sidebar avec un titre personnalisé.
 */
export const CustomTitle: Story = {
  args: {
    categories: [
      { id: 'all', label: 'Tous' },
      { id: 'analytics', label: 'Analytique' },
      { id: 'marketing', label: 'Marketing' },
    ],
    selectedId: 'all',
    onSelect: () => {},
    title: 'Filtres',
  },
};

/**
 * Sur téléphone, la même liste devient une liste déroulante au-dessus du contenu
 * (`CategorySelect`) ; sur ordinateur, la colonne (`CategorySidebar`).
 */
function ResponsiveDemo() {
  const [selected, setSelected] = useState('all');
  const categories = [
    { id: 'all', label: 'Tous' },
    { id: 'signature', label: 'Signature électronique' },
    { id: 'crm', label: 'CRM' },
  ];
  return (
    <div className="flex h-[300px] w-full rounded-lg border">
      <CategorySidebar categories={categories} selectedId={selected} onSelect={setSelected} className="hidden h-auto md:flex" />
      <div className="flex-1 p-4">
        <CategorySelect categories={categories} selectedId={selected} onSelect={setSelected} className="mb-4 md:hidden" />
        <p className="text-sm text-muted-foreground">Catégorie : {selected}</p>
      </div>
    </div>
  );
}

export const AvecListeDeroulanteSurTelephone: Story = {
  args: {
    categories: sampleCategories,
    selectedId: 'all',
    onSelect: () => {},
  },
  parameters: { layout: 'padded' },
  render: () => <ResponsiveDemo />,
};
