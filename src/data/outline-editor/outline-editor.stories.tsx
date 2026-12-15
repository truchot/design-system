import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Input } from '../../primitives/input';
import { Textarea } from '../../primitives/textarea';
import { OutlineEditor, type OutlineEditorLabels, type OutlineGroup, type OutlineItem } from './outline-editor';

interface Timed extends OutlineItem {
  minutes: number;
  description?: string;
}

const coursLabels: OutlineEditorLabels = {
  groupTitle: 'Titre de la section',
  itemTitle: 'Titre de la leçon',
  addGroup: 'Ajouter une section',
  addItem: 'Ajouter une leçon',
  dragGroup: (t) => `Déplacer la section « ${t} »`,
  dragItem: (t) => `Déplacer la leçon « ${t} »`,
  groupActions: (t) => `Actions de la section « ${t} »`,
  itemActions: (t) => `Actions de la leçon « ${t} »`,
  moveUp: 'Monter',
  moveDown: 'Descendre',
  moveTo: 'Déplacer vers',
  moveToGroup: (t) => `« ${t} »`,
  deleteGroup: 'Supprimer la section',
  deleteItem: 'Supprimer la leçon',
  confirmDelete: 'Supprimer',
  cancel: 'Annuler',
};

const programmeLabels: OutlineEditorLabels = {
  ...coursLabels,
  groupTitle: 'Nom du module',
  itemTitle: "Nom de l'activité",
  addGroup: 'Ajouter un module',
  addItem: 'Ajouter une activité',
  dragGroup: (t) => `Déplacer le module « ${t} »`,
  dragItem: (t) => `Déplacer l'activité « ${t} »`,
  groupActions: (t) => `Actions du module « ${t} »`,
  itemActions: (t) => `Actions de l'activité « ${t} »`,
  deleteGroup: 'Supprimer le module',
  deleteItem: "Supprimer l'activité",
};

let next = 100;
const newId = () => `n${next++}`;

/** The state an application keeps: the outline only reports each change. */
function useOutline(initial: OutlineGroup<Timed>[]) {
  const [groups, setGroups] = useState(initial);
  const take = (all: OutlineGroup<Timed>[], itemId: string) => {
    let taken: Timed | undefined;
    const rest = all.map((g) => ({ ...g, items: g.items.filter((i) => (i.id === itemId ? ((taken = i), false) : true)) }));
    return { rest, taken };
  };
  const updateItem = (itemId: string, change: Partial<Timed>) =>
    setGroups((all) => all.map((g) => ({ ...g, items: g.items.map((i) => (i.id === itemId ? { ...i, ...change } : i)) })));
  return {
    groups,
    updateItem,
    handlers: {
      onAddGroup: () => setGroups((all) => [...all, { id: newId(), title: 'Nouveau', items: [] }]),
      onAddItem: (groupId: string) =>
        setGroups((all) => all.map((g) => (g.id === groupId ? { ...g, items: [...g.items, { id: newId(), title: 'Nouvelle', minutes: 30 }] } : g))),
      onRenameGroup: (groupId: string, title: string) => setGroups((all) => all.map((g) => (g.id === groupId ? { ...g, title } : g))),
      onRenameItem: (itemId: string, title: string) => updateItem(itemId, { title }),
      onMoveGroup: (groupId: string, position: number) =>
        setGroups((all) => {
          const moved = all.find((g) => g.id === groupId)!;
          const rest = all.filter((g) => g.id !== groupId);
          rest.splice(position, 0, moved);
          return rest;
        }),
      onMoveItem: (itemId: string, groupId: string, position: number) =>
        setGroups((all) => {
          const { rest, taken } = take(all, itemId);
          return rest.map((g) => (g.id === groupId && taken ? { ...g, items: [...g.items.slice(0, position), taken, ...g.items.slice(position)] } : g));
        }),
      onDeleteGroup: (groupId: string) => setGroups((all) => all.filter((g) => g.id !== groupId)),
      onDeleteItem: (itemId: string) => setGroups((all) => take(all, itemId).rest),
    },
  };
}

const minutes = (items: Timed[]) => items.reduce((sum, i) => sum + i.minutes, 0);

const meta = {
  title: 'Organismes/OutlineEditor',
  component: OutlineEditor,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof OutlineEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

const noop = () => {};
const baseArgs = {
  groups: [],
  labels: coursLabels,
  onAddGroup: noop,
  onAddItem: noop,
  onRenameGroup: noop,
  onRenameItem: noop,
  onMoveGroup: noop,
  onMoveItem: noop,
  onDeleteGroup: noop,
  onDeleteItem: noop,
};

function PlanDeCours() {
  const { groups, handlers, updateItem } = useOutline([
    { id: 's1', title: 'Bien démarrer', items: [{ id: 'l1', title: 'Bienvenue', minutes: 5 }, { id: 'l2', title: 'Installer les outils', minutes: 20 }] },
    { id: 's2', title: 'Premiers pas', items: [{ id: 'l3', title: 'Votre premier article', minutes: 45 }] },
    { id: 's3', title: 'Pour aller plus loin', items: [] },
  ]);
  return (
    <OutlineEditor
      id="plan-de-cours"
      groups={groups}
      labels={coursLabels}
      {...handlers}
      emptyGroup="Aucune leçon dans cette section."
      groupMeta={(g) => `${g.items.length} leçon${g.items.length > 1 ? 's' : ''} · ${minutes(g.items)} min`}
      confirmGroupDeletion={(g) => (g.items.length ? { title: `Supprimer la section « ${g.title} » ?`, description: `Ses ${g.items.length} leçons seront supprimées.` } : null)}
      itemTrailing={(item) => (
        <>
          <Input
            aria-label={`Durée de « ${item.title} »`}
            inputMode="numeric"
            className="w-16 text-right"
            value={item.minutes}
            onChange={(e) => updateItem(item.id, { minutes: Number(e.target.value.replace(/\D/g, '')) || 0 })}
          />
          <span className="text-muted-foreground text-sm">min</span>
        </>
      )}
    />
  );
}

/** Le plan d'un cours en ligne : sections, leçons et leur durée, enregistrés à chaque changement. */
export const PlanDeCoursEnLigne: Story = { args: baseArgs, render: () => <PlanDeCours /> };

function Programme() {
  const { groups, handlers, updateItem } = useOutline([
    {
      id: 'm1',
      title: 'Découvrir WordPress',
      items: [
        { id: 'a1', title: "Tour de l'interface", minutes: 60, description: 'Le tableau de bord, les menus, les réglages.' },
        { id: 'a2', title: 'Le naming', minutes: 30, description: '' },
      ],
    },
    { id: 'm2', title: 'Rédiger', items: [{ id: 'a3', title: 'Votre premier article', minutes: 90, description: '' }] },
  ]);
  return (
    <OutlineEditor
      id="programme"
      groups={groups}
      labels={programmeLabels}
      {...handlers}
      canDeleteItem={(_i, g) => g.items.length > 1}
      canDeleteGroup={() => groups.length > 1}
      groupMeta={(g) => `${minutes(g.items)} min`}
      itemTrailing={(item) => (
        <>
          <Input
            aria-label={`Durée de « ${item.title} »`}
            inputMode="numeric"
            className="w-16 text-right"
            value={item.minutes}
            onChange={(e) => updateItem(item.id, { minutes: Number(e.target.value.replace(/\D/g, '')) || 0 })}
          />
          <span className="text-muted-foreground text-sm">min</span>
        </>
      )}
      itemDetails={(item) => (
        <Textarea
          aria-label={`Description de « ${item.title} »`}
          placeholder="Description (facultatif)"
          rows={2}
          value={item.description ?? ''}
          onChange={(e) => updateItem(item.id, { description: e.target.value })}
        />
      )}
    />
  );
}

/**
 * Les modules et activités d'un programme : une description sous chaque activité,
 * au moins une activité par module, au moins un module.
 */
export const ModulesEtActivites: Story = { args: { ...baseArgs, labels: programmeLabels }, render: () => <Programme /> };
