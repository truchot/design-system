import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { CalculationCard } from './formula/CalculationCard';
import { FormulaComposer } from './formula/FormulaComposer';
import { FormulaField } from './formula/FormulaField';
import { FormulaCatalogContext } from './formula/formulaCatalog';
import { trainingFormulaCatalog } from './__fixtures__/trainingCatalog';

/**
 * Les pièces des formules de l'éditeur de documents. Elles lisent le
 * catalogue des données (`FormulaCatalogContext`) que l'éditeur pose à partir
 * de `calculations.catalog` ; ici, un dossier de formation d'exemple.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur de documents/Formules',
  component: FormulaComposer,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <FormulaCatalogContext.Provider value={trainingFormulaCatalog}>
        <div className="relative min-h-[560px] max-w-3xl">
          <Story />
        </div>
      </FormulaCatalogContext.Provider>
    ),
  ],
} satisfies Meta<typeof FormulaComposer>;

export default meta;
type Story = StoryObj<typeof meta>;

const save = async () => null;
const args = { onSubmit: save, onClose: () => undefined };

/**
 * `FormulaComposer` : la saisie d'une formule, là où l'on écrit. La formule
 * (données en pastilles, opérations, erreur soulignée), son résultat sur les
 * valeurs d'exemple, son format, son nom. Tapez « heu » pour voir les données
 * proposées.
 *
 * **Se compose de** : `FormulaField`, la liste des données proposées, les
 * formats suggérés (`suggestCalculationFormats`), `Input` pour le nom,
 * `Button`. Sur téléphone, une barre d'opérations s'ajoute au-dessus du clavier.
 */
export const NewFormula: Story = {
  name: 'Nouvelle formule',
  args: { ...args, position: { top: 0, left: 0 } },
};

/** Modifier une formule enregistrée : la formule, le format et le nom sont repris. */
export const EditFormula: Story = {
  name: 'Modifier une formule',
  args: {
    ...args,
    position: { top: 0, left: 0 },
    editing: { name: 'Jours stagiaire', source: '{{training_days_count}} × {{training_attendees_count}}' },
  },
};

/** Une formule fausse : le message du langage, et l'endroit souligné. */
export const WithError: Story = {
  name: 'Formule fausse',
  args: { ...args, position: { top: 0, left: 0 }, editing: { name: 'Heures par jour', source: '{{training_hours}} ÷' } },
};

function FieldExample() {
  const [change, setChange] = React.useState<{ formula: string; word: string | null }>({ formula: '', word: null });
  return (
    <div className="grid max-w-xl gap-2">
      <FormulaField initialFormula="{{training_cost}} − {{advance_payment}}" onChange={setChange} onEscape={() => undefined} />
      <p className="text-xs text-muted-foreground">
        Formule : <code>{change.formula || '…'}</code> · mot en cours : <code>{change.word ?? '—'}</code>
      </p>
    </div>
  );
}

/**
 * `FormulaField` : le champ de la formule, un petit éditeur TipTap d'une
 * ligne. Les données y sont des pastilles, les opérations sont colorées.
 */
export const Field: Story = {
  name: 'Champ de formule',
  args,
  render: () => <FieldExample />,
};

/**
 * `CalculationCard` : ce que montre la pastille d'une formule enregistrée,
 * au survol ou au toucher : sa formule lisible, et de quoi la modifier.
 */
export const Card: Story = {
  name: 'Carte d’une formule',
  args,
  render: () => (
    <CalculationCard
      calculation={{ id: 'calc-1', key: 'calc_jours_stagiaire', name: 'Jours stagiaire', source: '{{training_days_count}} × {{training_attendees_count}}' }}
      position={{ top: 0, left: 0 }}
      onEdit={() => undefined}
      onPointerEnter={() => undefined}
      onPointerLeave={() => undefined}
    />
  ),
};
