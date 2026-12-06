import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToolChoiceEmptyState, ToolChoiceGrid, type ToolChoiceOption } from './tool-choice';
import { ToolRequestCallout } from './tool-request-callout';

const tools: ToolChoiceOption[] = [
  { key: 'edusign', label: 'EduSign', url: 'https://edusign.com' },
  { key: 'documenso', label: 'Documenso', url: 'https://documenso.com' },
];

/** Le choix de l'outil qu'on utilise (signature, émargement…), en cartes. Recliquer la carte choisie la décoche. */
const meta = {
  title: 'Molécules/ToolChoiceGrid',
  component: ToolChoiceGrid,
  tags: ['autodocs'],
  args: { tools, selectedKey: '', onSelect: () => {} },
} satisfies Meta<typeof ToolChoiceGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AucunChoisi: Story = {};

export const OutilChoisi: Story = { args: { selectedKey: 'documenso' } };

/** Tel que dans la modale des conventions : l'état vide, les cartes, puis l'encart « outil manquant ». */
export const AvecEtatVide: Story = {
  render: (args) => {
    const [selectedKey, setSelectedKey] = useState(args.selectedKey);
    return (
      <div className="space-y-6">
        {!selectedKey && (
          <ToolChoiceEmptyState
            title="Veuillez sélectionner un outil de signature ci-dessous pour commencer."
            description="Configurez votre outil de signature électronique dans la section ci-dessous."
          />
        )}
        <div className="space-y-4">
          <h2 className="font-medium text-xl">Quel outil utilisez-vous pour signer votre convention ?</h2>
          <ToolChoiceGrid tools={args.tools} selectedKey={selectedKey} onSelect={setSelectedKey} />
          {!selectedKey && <ToolRequestCallout onRequest={() => {}} />}
        </div>
      </div>
    );
  },
};
