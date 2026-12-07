import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from '../icons';
import { VariableMenu } from './variable-menu';

const meta = {
  title: 'Organismes/Éditeurs/Briques/Menu des variables',
  component: VariableMenu,
  tags: ['autodocs'],
  args: { onSelect: () => {}, showKeys: true },
} satisfies Meta<typeof VariableMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const DATA = [
  { key: 'org_name', label: 'Nom de l’organisme' },
  { key: 'training_title', label: 'Intitulé de la formation' },
  { key: 'training_hours', label: 'Nombre d’heures' },
];

export const Default: Story = {
  args: { variables: DATA },
};

/** Les formules de l'application se rangent sous leur titre, après les données. */
export const AvecCalculs: Story = {
  args: {
    variables: [
      ...DATA,
      { key: 'calc_nombre_de_jours', label: 'Nombre de jours', group: 'Vos formules' },
      { key: 'calc_heures_par_jour', label: 'Heures par jour', group: 'Vos formules' },
    ],
  },
};

/** « Créer une formule personnalisée » en tête : une formule est une donnée dynamique comme les autres. */
export const AvecNouvelleFormule: Story = {
  args: {
    actions: [{ label: 'Créer une formule personnalisée', icon: Plus, onSelect: () => {} }],
    variables: [
      ...DATA,
      { key: 'calc_jours_stagiaire', label: 'Nombre de jours stagiaire', group: 'Vos formules' },
      { key: 'calc_nombre_de_jours', label: 'Nombre de jours', group: 'Vos formules' },
    ],
  },
};

/** Sur un téléphone : un tiroir en bas, avec une recherche par libellé. */
export const SurTelephone: Story = {
  ...AvecNouvelleFormule,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
