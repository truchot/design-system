import { formatCalculationResult } from './calculationFormat';
import { evaluateFormula } from './evaluateFormula';
import type { Calculation } from './parseCalculation';

/** Le texte qu'un document affiche pour un calcul, sur les valeurs d'un document. */
export function calculateFormula(
  calculation: Calculation,
  values: Readonly<Record<string, string | undefined>>,
): string {
  return formatCalculationResult(evaluateFormula(calculation.formula, values), calculation.format);
}
