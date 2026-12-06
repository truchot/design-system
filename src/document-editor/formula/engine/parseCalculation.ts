import { Result } from './Result';
import { parseCalculationFormat, type CalculationFormat } from './calculationFormat';
import { FormulaError, shiftFormulaError } from './FormulaError';
import type { FormulaNode, FormulaVariable } from './formulaTree';
import { parseFormula } from './parseFormula';

/** Un calcul : la formule analysée, et le format de son résultat s'il en a un. */
export interface Calculation {
  formula: FormulaNode;
  format: CalculationFormat | null;
}

/** `.format("…")` en fin de formule, guillemets droits, typographiques ou chevrons. */
const FORMAT_CALL = /\.format\s*\(\s*(?:"([^"]*)"|“([^”]*)”|«\s*([^»]*?)\s*»)\s*\)\s*$/;
const FORMAT_WORD = /\.format\b/;

/**
 * Lit une formule telle que l'auteur du modèle l'écrit, avec son format éventuel à la
 * fin : `{{training_hours}} ÷ 7 .format("0,5")`. Les positions des
 * erreurs sont celles de la formule entière.
 */
export function parseCalculation(
  source: string,
  variables: readonly FormulaVariable[],
): Result<Calculation, FormulaError> {
  const call = FORMAT_CALL.exec(source);
  const formulaSource = call ? source.slice(0, call.index) : source;

  const word = FORMAT_WORD.exec(formulaSource);
  if (word) {
    return Result.failure(
      new FormulaError(
        'FORMAT_SYNTAX',
        'Écrivez le format à la fin, entre guillemets, par exemple .format("0,5").',
        word.index,
      ),
    );
  }

  const formula = parseFormula(formulaSource, variables);
  if (formula.isFailure) return Result.failure(formula.error);
  if (!call) return Result.success({ formula: formula.value, format: null });

  const pattern = call[1] ?? call[2] ?? call[3] ?? '';
  const format = parseCalculationFormat(pattern);
  if (format.isFailure) return Result.failure(shiftFormulaError(format.error, call.index + call[0].indexOf(pattern)));
  return Result.success({ formula: formula.value, format: format.value });
}

/**
 * Une source coupée en sa formule et son format (`null` sans `.format`), pour
 * les montrer à part : `{{training_hours}} ÷ 7 .format("0,5")` → la formule
 * `{{training_hours}} ÷ 7` et le format `0,5`.
 */
export function splitCalculationSource(source: string): { formula: string; format: string | null } {
  const call = FORMAT_CALL.exec(source);
  if (!call) return { formula: source.trim(), format: null };
  return { formula: source.slice(0, call.index).trim(), format: call[1] ?? call[2] ?? call[3] ?? '' };
}

/** L'inverse : la source d'une formule et de son format, telle qu'on l'enregistre. */
export function calculationSource(formula: string, format: string | null): string {
  const trimmed = formula.trim();
  return format ? `${trimmed} .format("${format}")` : trimmed;
}
