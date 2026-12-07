import type { FormulaCatalog } from '../formula/editorCalculations';
import type { FormulaQuantity } from '../formula/engine/formulaTree';
import type { TemplateVariableData } from '../model/TemplateVariable';

/**
 * Un catalogue d'exemple, celui d'un dossier de formation : de quoi montrer
 * l'éditeur dans les stories et l'éprouver dans les tests. Une application
 * fournit le sien.
 */
const DATA: ReadonlyArray<{ key: string; label: string; quantity?: FormulaQuantity; example?: string }> = [
  { key: 'org_name', label: 'Nom de l’organisme' },
  { key: 'org_siret', label: 'SIRET de l’organisme' },
  { key: 'training_title', label: 'Intitulé de la formation' },
  { key: 'training_hours', label: 'Nombre d’heures', quantity: 'hours', example: '35' },
  { key: 'training_days_count', label: 'Nombre de journées', quantity: 'count', example: '5' },
  { key: 'training_attendees_count', label: 'Nombre de stagiaires', quantity: 'count', example: '8' },
  { key: 'training_unit_cost', label: 'Coût unitaire', quantity: 'money', example: '300' },
  { key: 'training_cost', label: 'Coût de la formation', quantity: 'money', example: '2100' },
  { key: 'bilan_cost', label: 'Coût du bilan', quantity: 'money', example: '1800' },
  { key: 'advance_payment', label: 'Acompte', quantity: 'money', example: '630' },
  { key: 'signature_date', label: 'Date de signature' },
];

export const trainingFormulaCatalog: FormulaCatalog = {
  variables: DATA.map(({ key, label, quantity }) => ({ key, label, numeric: quantity !== undefined, quantity })),
  exampleValues: Object.fromEntries(DATA.filter((data) => data.example).map((data) => [data.key, data.example ?? ''])),
};

/** Les variables que le menu « Variables » propose. */
export const trainingVariables: TemplateVariableData[] = DATA.map(({ key, label }) => ({ key, label }));

/** Les variables image, sources des blocs Image ; l'application donne leur adresse (`imageValues`). */
export const trainingImageVariables: TemplateVariableData[] = [{ key: 'org_logo', label: 'Logo de l’organisme', kind: 'image' }];
