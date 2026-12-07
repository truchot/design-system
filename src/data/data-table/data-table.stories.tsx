import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import { type ColumnDef } from '@tanstack/react-table';
import { DataTableCore } from './DataTableCore';
import { DataTablePagination } from './DataTablePagination';
import { DataTableRows, DataTableRowsHeader, DataTableRow, DataTableRowCell } from './DataTableRows';
import { SegmentedProgressBar } from '../../display/segmented-progress-bar';
import { StatusPill } from '../../display/status-pill';
import { Avatar, AvatarGroup } from '../../primitives/avatar';
import { Checkbox } from '../../primitives/checkbox';
import { Button } from '../../primitives/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../overlays/dropdown-menu';
import { ChevronRight, Download, FileText, MoreHorizontal } from '../../icons';

const meta = {
  title: 'Organismes/DataTable',
  component: DataTableRows,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

// ─── Dossiers : lignes cliquables, avatars, progression, statut ───

type Dossier = {
  id: string;
  nom: string;
  beneficiaires: string[];
  progression: number;
  statut: 'En attente' | 'En cours' | 'Terminé';
};

const dossiers: Dossier[] = [
  { id: '1', nom: 'Huttosoft / Full Site Editing', beneficiaires: ['Baptiste Martin', 'Emma Petit'], progression: 0, statut: 'En attente' },
  { id: '2', nom: 'iExec / Claude Code - Web 3', beneficiaires: ['Marc Laurent'], progression: 0, statut: 'En attente' },
  { id: '3', nom: 'Acme Corp / React Avancé', beneficiaires: ['Jean Dupont', 'Marie Curie', 'Ada Lovelace'], progression: 71, statut: 'En cours' },
  { id: '4', nom: 'StartupX / Design System', beneficiaires: ['Pierre Bernard'], progression: 100, statut: 'Terminé' },
  { id: '5', nom: 'BigCorp / TypeScript Pro', beneficiaires: ['Sophie Lefèvre', 'Thomas Roux'], progression: 43, statut: 'En cours' },
];

const statutTone = { 'En attente': 'neutral', 'En cours': 'info', Terminé: 'success' } as const;

const dossierColumns: ColumnDef<Dossier>[] = [
  { accessorKey: 'nom', header: 'Nom du dossier' },
  { accessorKey: 'beneficiaires', header: 'Bénéficiaires' },
  { accessorKey: 'progression', header: 'Progression' },
  { accessorKey: 'statut', header: 'Statut' },
];

const DOSSIER_GRID = 'minmax(0,2fr) minmax(0,1fr) minmax(0,1.4fr) minmax(0,1fr) auto';

function DossierHeader() {
  return (
    <DataTableRowsHeader>
      <DataTableRowCell>Nom du dossier</DataTableRowCell>
      <DataTableRowCell>Bénéficiaires</DataTableRowCell>
      <DataTableRowCell>Progression</DataTableRowCell>
      <DataTableRowCell>Statut</DataTableRowCell>
      <span className="w-4" aria-hidden />
    </DataTableRowsHeader>
  );
}

function DossierRow({ dossier }: { dossier: Dossier }) {
  return (
    <DataTableRow interactive asChild>
      <a href={`#dossier-${dossier.id}`} onClick={(e) => e.preventDefault()}>
        <DataTableRowCell className="font-medium">{dossier.nom}</DataTableRowCell>
        <DataTableRowCell>
          <AvatarGroup items={dossier.beneficiaires.map((name) => ({ name }))} max={3} />
        </DataTableRowCell>
        <DataTableRowCell className="text-sm">
          <SegmentedProgressBar progress={dossier.progression} showText />
        </DataTableRowCell>
        <DataTableRowCell>
          <StatusPill tone={statutTone[dossier.statut]} label={dossier.statut} dot />
        </DataTableRowCell>
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
      </a>
    </DataTableRow>
  );
}

/**
 * Lignes-cartes cliquables (chaque ligne est un lien), branchées sur
 * `DataTableCore` pour la pagination.
 */
export const Default: Story = {
  render: () => (
    <DataTableCore columns={dossierColumns} data={dossiers} pageCount={1}>
      {({ table }) => (
        <div className="space-y-4">
          <DataTableRows columns={DOSSIER_GRID}>
            <DossierHeader />
            {table.getRowModel().rows.map((row) => (
              <DossierRow key={row.id} dossier={row.original} />
            ))}
          </DataTableRows>
          <DataTablePagination table={table} page={1} pageCount={1} onPageChange={() => {}} />
        </div>
      )}
    </DataTableCore>
  ),
};

// ─── Sélection : une case à cocher par ligne ───

function SelectionDemo() {
  const [selected, setSelected] = React.useState<Set<string>>(new Set(['3']));
  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const all = selected.size === dossiers.length;
  return (
    <DataTableRows columns="auto minmax(0,2fr) minmax(0,1fr) minmax(0,1fr)">
      <DataTableRowsHeader>
        <Checkbox
          aria-label="Tout sélectionner"
          checked={all ? true : selected.size ? 'indeterminate' : false}
          onCheckedChange={() => setSelected(all ? new Set() : new Set(dossiers.map((d) => d.id)))}
        />
        <DataTableRowCell>Nom du dossier</DataTableRowCell>
        <DataTableRowCell>Bénéficiaires</DataTableRowCell>
        <DataTableRowCell>Statut</DataTableRowCell>
      </DataTableRowsHeader>
      {dossiers.map((d) => (
        <DataTableRow key={d.id} selected={selected.has(d.id)} interactive onClick={() => toggle(d.id)}>
          <Checkbox
            aria-label={`Sélectionner ${d.nom}`}
            checked={selected.has(d.id)}
            onCheckedChange={() => toggle(d.id)}
            onClick={(e) => e.stopPropagation()}
          />
          <DataTableRowCell className="font-medium">{d.nom}</DataTableRowCell>
          <DataTableRowCell>
            <AvatarGroup items={d.beneficiaires.map((name) => ({ name }))} max={3} size="sm" />
          </DataTableRowCell>
          <DataTableRowCell>
            <StatusPill tone={statutTone[d.statut]} label={d.statut} dot />
          </DataTableRowCell>
        </DataTableRow>
      ))}
    </DataTableRows>
  );
}

/** Lignes sélectionnables : la ligne cochée prend l'état `selected`. */
export const Selection: Story = {
  render: () => <SelectionDemo />,
};

// ─── Participants : lignes compactes avec menu d'actions ───

const participants = [
  { id: '1', name: 'Camille Durand', email: 'camille.durand@example.fr', role: 'Formatrice', tone: 'brand' },
  { id: '2', name: 'Jean Dupont', email: 'jean.dupont@example.fr', role: 'Apprenant', tone: 'neutral' },
  { id: '3', name: 'Ada Lovelace', email: 'ada.lovelace@example.fr', role: 'Apprenante', tone: 'neutral' },
  { id: '4', name: 'Marc Laurent', email: 'marc.laurent@example.fr', role: 'Invité', tone: 'warning' },
] as const;

/** Densité `compact` : une ligne par personne, avec un menu d'actions en bout. */
export const Compact: Story = {
  render: () => (
    <DataTableRows columns="minmax(0,1.6fr) minmax(0,1fr) auto" className="gap-2">
      <DataTableRowsHeader>
        <DataTableRowCell>Participant</DataTableRowCell>
        <DataTableRowCell>Rôle</DataTableRowCell>
        <span className="w-9" aria-hidden />
      </DataTableRowsHeader>
      {participants.map((p) => (
        <DataTableRow key={p.id} size="compact">
          <DataTableRowCell className="flex items-center gap-3">
            <Avatar name={p.name} size="sm" />
            <span className="min-w-0">
              <span className="block truncate font-medium">{p.name}</span>
              <span className="block truncate text-sm text-muted-foreground">{p.email}</span>
            </span>
          </DataTableRowCell>
          <DataTableRowCell>
            <StatusPill tone={p.tone} shape="rounded" label={p.role} />
          </DataTableRowCell>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={`Actions pour ${p.name}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Modifier le rôle</DropdownMenuItem>
              <DropdownMenuItem>Renvoyer l'invitation</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Retirer</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DataTableRow>
      ))}
    </DataTableRows>
  ),
};

// ─── Documents : icône, métadonnées, action, ligne désactivée ───

const documents = [
  { id: '1', name: 'Convention de formation.pdf', size: '182 Ko', date: '2 déc. 2026', ready: true },
  { id: '2', name: 'Programme détaillé.pdf', size: '96 Ko', date: '28 nov. 2026', ready: true },
  { id: '3', name: 'Attestation de fin de formation.pdf', size: '—', date: 'En cours de génération', ready: false },
];

/** Une ligne `disabled` pour un document pas encore prêt. */
export const Documents: Story = {
  render: () => (
    <DataTableRows columns="minmax(0,2fr) minmax(0,0.6fr) minmax(0,1.2fr) auto">
      <DataTableRowsHeader>
        <DataTableRowCell>Document</DataTableRowCell>
        <DataTableRowCell>Taille</DataTableRowCell>
        <DataTableRowCell>Ajouté le</DataTableRowCell>
        <span className="w-9" aria-hidden />
      </DataTableRowsHeader>
      {documents.map((d) => (
        <DataTableRow key={d.id} disabled={!d.ready}>
          <DataTableRowCell className="flex items-center gap-3">
            <FileText className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="truncate font-medium">{d.name}</span>
          </DataTableRowCell>
          <DataTableRowCell className="text-sm text-muted-foreground tabular-nums">{d.size}</DataTableRowCell>
          <DataTableRowCell className="text-sm text-muted-foreground">{d.date}</DataTableRowCell>
          <Button variant="ghost" size="icon" aria-label={`Télécharger ${d.name}`} disabled={!d.ready}>
            <Download />
          </Button>
        </DataTableRow>
      ))}
    </DataTableRows>
  ),
};

/** Aucune ligne : l'en-tête reste, un message prend la place des lignes. */
export const Empty: Story = {
  render: () => (
    <DataTableRows columns={DOSSIER_GRID}>
      <DossierHeader />
      <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-border py-16 text-center">
        <h3 className="mb-2 text-lg font-semibold">Aucun dossier</h3>
        <p className="text-sm text-muted-foreground">
          Créez votre premier dossier de formation pour commencer.
        </p>
      </div>
    </DataTableRows>
  ),
};
