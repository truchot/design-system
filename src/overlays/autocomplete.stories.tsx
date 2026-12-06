import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Autocomplete } from './autocomplete';
import { InitialsAvatar } from '../primitives/initials-avatar';
import { Badge } from '../primitives/badge';

interface Person {
  id: string;
  name: string;
  email: string;
  type: 'internal' | 'external';
}

const PEOPLE: Person[] = [
  { id: '1', name: 'Jean Dupont', email: 'jean.dupont@example.com', type: 'internal' },
  { id: '2', name: 'Marie Curie', email: 'marie.curie@example.com', type: 'internal' },
  { id: '3', name: 'Paul Martin', email: 'paul.martin@example.com', type: 'external' },
  { id: '4', name: 'Sophie Bernard', email: 'sophie.bernard@example.com', type: 'external' },
  { id: '5', name: 'Luc Petit', email: 'luc.petit@example.com', type: 'internal' },
];

const fetchPeople = (query: string) =>
  new Promise<Person[]>((resolve) => {
    setTimeout(() => {
      const q = query.toLowerCase();
      resolve(
        PEOPLE.filter(
          (p) =>
            p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)
        )
      );
    }, 400);
  });

const meta = {
  title: 'Molécules/Autocomplete',
  component: Autocomplete,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Autocomplete>;

export default meta;
// Plain StoryObj: these are render-only stories (the component's required
// fn props are supplied inside render), so args must stay optional.
type Story = StoryObj;

export const Basic: Story = {
  render: () => (
    <div className="w-[26rem] max-w-full">
      <Autocomplete<Person>
        label="Rechercher une personne"
        placeholder="Nom ou email…"
        fetchItems={fetchPeople}
        getItemId={(p) => p.id}
        getItemLabel={(p) => p.name}
        onSelect={() => {}}
        helperText="Saisissez au moins 2 caractères."
      />
    </div>
  ),
};

export const CustomRows: Story = {
  render: () => (
    <div className="w-[26rem] max-w-full">
      <Autocomplete<Person>
        label="Formateur"
        placeholder="Rechercher un formateur…"
        fetchItems={fetchPeople}
        getItemId={(p) => p.id}
        getItemLabel={(p) => p.name}
        onSelect={() => {}}
        renderItem={(p) => (
          <div className="flex w-full items-center gap-3">
            <InitialsAvatar name={p.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{p.name}</p>
              <p className="text-muted-foreground truncate text-xs">{p.email}</p>
            </div>
            <Badge variant={p.type === 'internal' ? 'default' : 'secondary'}>
              {p.type === 'internal' ? 'Interne' : 'Externe'}
            </Badge>
          </div>
        )}
      />
    </div>
  ),
};

/** Controlled mode — caller owns items + isLoading (e.g. a reactive search hook). */
export const Controlled: Story = {
  render: () => {
    const [items, setItems] = useState<Person[]>([]);
    const [loading, setLoading] = useState(false);
    const search = (q: string) => {
      if (q.length < 2) {
        setItems([]);
        return;
      }
      setLoading(true);
      setTimeout(() => {
        const t = q.toLowerCase();
        setItems(
          PEOPLE.filter(
            (p) =>
              p.name.toLowerCase().includes(t) || p.email.toLowerCase().includes(t)
          )
        );
        setLoading(false);
      }, 400);
    };
    return (
      <div className="w-[26rem] max-w-full">
        <Autocomplete<Person>
          label="Contrôlé (items + isLoading)"
          placeholder="Nom ou email…"
          items={items}
          isLoading={loading}
          onQueryChange={search}
          getItemId={(p) => p.id}
          getItemLabel={(p) => p.name}
          onSelect={() => {}}
        />
      </div>
    );
  },
};

export const WithError: Story = {
  render: () => (
    <div className="w-[26rem] max-w-full">
      <Autocomplete<Person>
        label="Bénéficiaire"
        required
        fetchItems={fetchPeople}
        getItemId={(p) => p.id}
        getItemLabel={(p) => p.name}
        onSelect={() => {}}
        error="Ce champ est requis."
      />
    </div>
  ),
};
