import type { Meta, StoryObj } from '@storybook/react-vite';
import { SourceLink, SourceLinks } from './source-link';

const meta = {
  title: 'Atomes/SourceLink',
  component: SourceLinks,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Pages publiques d'où viennent les informations d'une carte (Annuaire des entreprises, Pappers, registre public des OF). Chaque lien s'ouvre dans un nouvel onglet ; survolé, son fond passe à `--muted-hover` ; pressé, il se tasse comme un bouton (`--motion-scale-press`).",
      },
    },
  },
} satisfies Meta<typeof SourceLinks>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Les sources de l'entité juridique, sur la page « Paramètres ». */
export const Entreprise: Story = {
  args: {
    sources: [
      { name: 'Annuaire des entreprises', href: 'https://annuaire-entreprises.data.gouv.fr/etablissement/91841994600010' },
      { name: 'Pappers', href: 'https://www.pappers.fr/entreprise/918419946' },
    ],
  },
};

/** La source du numéro de déclaration d'activité. */
export const DeclarationActivite: Story = {
  args: {
    sources: [
      {
        name: 'Registre public des OF',
        href: 'https://dgefp.opendatasoft.com/explore/assets/liste-publique-des-of-v2/view/?search=11755555555',
      },
    ],
  },
};

/** Un lien seul, hors d'une liste. */
export const Seul: Story = {
  args: { sources: [] },
  render: () => <SourceLink href="https://www.pappers.fr/entreprise/918419946">Pappers</SourceLink>,
};
