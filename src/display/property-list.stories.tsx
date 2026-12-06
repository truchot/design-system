import type { Meta, StoryObj } from '@storybook/react-vite';
import { Building2, Hash, Mail, MapPin, Users } from '../icons';
import { PropertyList, PropertyRow } from './property-list';
import { Input } from '../primitives/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select';

/**
 * Liste de propriétés : pictogramme et libellé à gauche, valeur à droite.
 *
 * Règles :
 * - En lecture, la valeur s'affiche telle quelle (carte d'identité de l'organisme).
 * - En saisie, le champ prend la place de la valeur (en-tête d'un e-mail) :
 *   `htmlFor` relie le libellé au champ et le centre sur sa hauteur.
 * - Un champ qui se nomme par `aria-labelledby` reçoit `labelId` à la place.
 */
const meta = {
  title: 'Molécules/PropertyList',
  component: PropertyList,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof PropertyList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Lecture: Story = {
  render: () => (
    <PropertyList>
      <PropertyRow icon={Building2} label="Raison sociale">
        Formation Excellence
      </PropertyRow>
      <PropertyRow icon={Hash} label="SIRET">
        732 829 320 00074
      </PropertyRow>
      <PropertyRow icon={MapPin} label="Adresse">
        12 rue de la République, 69002 Lyon
      </PropertyRow>
    </PropertyList>
  ),
};

export const Saisie: Story = {
  render: () => (
    <div className="max-w-2xl">
      <PropertyList>
        <PropertyRow icon={Mail} label="Objet" htmlFor="story-subject">
          <Input id="story-subject" defaultValue="Novembre 2026" />
        </PropertyRow>
        <PropertyRow icon={Users} label="Liste destinataire" htmlFor="story-list">
          <Select defaultValue="newsletter">
            <SelectTrigger id="story-list" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newsletter">Newsletter</SelectItem>
              <SelectItem value="clients">Clients</SelectItem>
            </SelectContent>
          </Select>
        </PropertyRow>
      </PropertyList>
    </div>
  ),
};
