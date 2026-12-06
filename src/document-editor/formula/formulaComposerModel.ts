import { calculateFormula } from './engine/calculateFormula';
import { formatCalculationResult } from './engine/calculationFormat';
import { parseCalculation, calculationSource, splitCalculationSource } from './engine/parseCalculation';
import { formulaSegments } from './engine/parseFormula';
import { parseFrenchNumber } from './engine/parseFrenchNumber';
import { suggestCalculationFormats } from './engine/suggestCalculationFormats';
import { normalizeCalculationName } from './engine/calculationName';
import type { FormulaCatalog } from './editorCalculations';
import type { TemplateVariableData } from '../model/TemplateVariable';

// Ce que la saisie d'une formule montre, sans React : les données qu'on peut
// y insérer, son erreur, son résultat sur les valeurs d'exemple, les formats.

/** Une donnée chiffrée proposée pendant la saisie, avec sa valeur d'exemple. */
export interface DataSuggestion {
  key: string;
  label: string;
  value: string;
}

/** Les données qu'une formule peut citer : les données chiffrées du catalogue. */
export function formulaData(catalog: FormulaCatalog): TemplateVariableData[] {
  return catalog.variables
    .filter((variable) => variable.numeric)
    .map(({ key, label }) => ({ key, label }));
}

function exampleValue(catalog: FormulaCatalog, key: string): string {
  return formatCalculationResult(parseFrenchNumber(catalog.exampleValues[key]), null);
}

/**
 * Les données à proposer pour le mot tapé (dans le libellé, sans accents ni
 * casse) ; toutes quand `word` est vide.
 */
export function suggestData(catalog: FormulaCatalog, word: string): DataSuggestion[] {
  const wanted = normalizeCalculationName(word);
  return formulaData(catalog)
    .filter((data) => wanted === '' || normalizeCalculationName(data.label).includes(wanted))
    .map(({ key, label }) => ({ key, label, value: exampleValue(catalog, key) }));
}

/** Ce que donne une formule en cours d'écriture. */
export interface FormulaAnalysis {
  /** L'erreur du langage, et où elle est dans la formule (formule seule, sans format). */
  error: { message: string; at: number; inFormat: boolean } | null;
  /** Le résultat sur les valeurs d'exemple, dans le format choisi. */
  result: string | null;
  /** Les formats proposés, avec leur résultat. */
  formats: { format: string; result: string }[];
}

/** Analyse la formule et le format choisi (`null` : aucun). Une formule vide n'a ni erreur ni résultat. */
export function analyseFormula(catalog: FormulaCatalog, formula: string, format: string | null): FormulaAnalysis {
  if (formula.trim() === '') return { error: null, result: null, formats: [] };
  const variables = catalog.variables;
  const values = catalog.exampleValues;

  const bare = parseCalculation(formula, variables);
  if (bare.isFailure) {
    return { error: { message: bare.error.message, at: bare.error.position, inFormat: false }, result: null, formats: [] };
  }
  const formats = suggestCalculationFormats(bare.value.formula, variables).map((suggested) => {
    const parsed = parseCalculation(calculationSource(formula, suggested), variables);
    return { format: suggested, result: parsed.isSuccess ? calculateFormula(parsed.value, values) : '' };
  });

  const withFormat = parseCalculation(calculationSource(formula, format), variables);
  if (withFormat.isFailure) {
    return {
      error: { message: withFormat.error.message, at: withFormat.error.position, inFormat: true },
      result: null,
      formats,
    };
  }
  return { error: null, result: calculateFormula(withFormat.value, values), formats };
}

/** Une formule enregistrée, relue avec les libellés de ses données : `Nombre d’heures ÷ 7,5`. */
export function describeCalculation(catalog: FormulaCatalog, source: string): { formula: string; format: string | null } {
  const { formula, format } = splitCalculationSource(source);
  const labels = new Map(catalog.variables.map((variable) => [variable.key, variable.label]));
  const text = formulaSegments(formula)
    .map((segment) => (segment.kind === 'data' && segment.key ? (labels.get(segment.key) ?? segment.text) : segment.text))
    .join(' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')');
  return { formula: text, format };
}
