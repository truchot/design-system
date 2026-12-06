import type { Meta, StoryObj } from '@storybook/react-vite';
import { DataTableCore } from './DataTableCore';
import { DataTablePagination } from './DataTablePagination';
import { Badge } from '../../primitives/badge';
import { SegmentedProgressBar } from '../../display/segmented-progress-bar';
import { Avatar, AvatarFallback } from '../../primitives/avatar';
import { type ColumnDef } from '@tanstack/react-table';

type Dossier = {
  id: string;
  nom: string;
  beneficiaires: Array<{ initials: string; name: string }>;
  progression: number;
  statut: 'En attente' | 'En cours' | 'Terminé';
};

const data: Dossier[] = [
  {
    id: '1',
    nom: 'Huttosoft / Full Site Editing',
    beneficiaires: [
      { initials: 'BM', name: 'Baptiste Martin' },
      { initials: 'EP', name: 'Emma Petit' },
    ],
    progression: 0,
    statut: 'En attente',
  },
  {
    id: '2',
    nom: 'iExec / Claude Code - Web 3',
    beneficiaires: [{ initials: 'ML', name: 'Marc Laurent' }],
    progression: 0,
    statut: 'En attente',
  },
  {
    id: '3',
    nom: 'Acme Corp / React Avancé',
    beneficiaires: [
      { initials: 'JD', name: 'Jean Dupont' },
      { initials: 'MC', name: 'Marie Curie' },
      { initials: 'AL', name: 'Ada Lovelace' },
    ],
    progression: 71,
    statut: 'En cours',
  },
  {
    id: '4',
    nom: 'StartupX / Design System',
    beneficiaires: [{ initials: 'PB', name: 'Pierre Bernard' }],
    progression: 100,
    statut: 'Terminé',
  },
  {
    id: '5',
    nom: 'BigCorp / TypeScript Pro',
    beneficiaires: [
      { initials: 'SL', name: 'Sophie Lefèvre' },
      { initials: 'TR', name: 'Thomas Roux' },
    ],
    progression: 43,
    statut: 'En cours',
  },
];

const statusVariantMap: Record<string, 'default' | 'secondary' | 'outline'> = {
  'En attente': 'outline',
  'En cours': 'secondary',
  'Terminé': 'default',
};

const columns: ColumnDef<Dossier>[] = [
  { accessorKey: 'nom', header: 'Nom du dossier' },
  { accessorKey: 'beneficiaires', header: 'Bénéficiaires' },
  { accessorKey: 'progression', header: 'Progression' },
  { accessorKey: 'statut', header: 'Status' },
];

const meta = {
  title: 'Organismes/DataTable',
  component: DataTableCore,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/dossiers',
        query: {},
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/**
 * Pattern card-rows tel qu'utilisé sur la page /dossiers.
 *
 * Chaque ligne est une carte indépendante avec espacement,
 * header en grille séparée, et pagination en bas.
 */
function CardRowsDemo() {
  return (
    <DataTableCore columns={columns} data={data} pageCount={1}>
      {({ table }) => (
        <div className="space-y-4">
          {/* Header */}
          <div className="grid grid-cols-4 gap-4 rounded-sm border p-4">
            <div className="text-sm font-medium text-foreground">Nom du dossier</div>
            <div className="text-sm font-medium text-foreground">Bénéficiaires</div>
            <div className="text-sm font-medium text-foreground">Progression</div>
            <div className="text-sm font-medium text-foreground">Status</div>
          </div>

          {/* Card rows */}
          <div className="flex flex-col gap-3">
            {table.getRowModel().rows.map((row) => {
              const dossier = row.original;
              return (
                <div
                  key={row.id}
                  className="grid grid-cols-4 items-center gap-4 rounded-sm border border-gray-200 bg-white p-4 transition-colors hover:bg-gray-50 cursor-pointer"
                >
                  <div className="font-medium">{dossier.nom}</div>
                  <div className="flex items-center gap-1">
                    {dossier.beneficiaires.map((b) => (
                      <Avatar key={b.initials} className="size-8 border">
                        <AvatarFallback className="text-xs">{b.initials}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                  <div className="text-sm">
                    <SegmentedProgressBar progress={dossier.progression} showText />
                  </div>
                  <div>
                    <Badge variant={statusVariantMap[dossier.statut]}>
                      {dossier.statut}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="mt-4">
            <DataTablePagination table={table} page={1} pageCount={1} onPageChange={() => {}} />
          </div>
        </div>
      )}
    </DataTableCore>
  );
}

export const Default: Story = {
  render: () => <CardRowsDemo />,
};

function EmptyDemo() {
  return (
    <DataTableCore columns={columns} data={[]} pageCount={0}>
      {({ table }) => (
        <div className="space-y-4">
          {/* Header */}
          <div className="grid grid-cols-4 gap-4 rounded-sm border p-4">
            <div className="text-sm font-medium text-foreground">Nom du dossier</div>
            <div className="text-sm font-medium text-foreground">Bénéficiaires</div>
            <div className="text-sm font-medium text-foreground">Progression</div>
            <div className="text-sm font-medium text-foreground">Status</div>
          </div>

          {/* Empty state */}
          <div className="flex flex-col items-center justify-center rounded-sm border py-16 text-center">
            <h3 className="mb-2 text-lg font-semibold">Aucun dossier</h3>
            <p className="text-sm text-muted-foreground">
              Créez votre premier dossier de formation pour commencer.
            </p>
          </div>
        </div>
      )}
    </DataTableCore>
  );
}

export const Empty: Story = {
  render: () => <EmptyDemo />,
};
