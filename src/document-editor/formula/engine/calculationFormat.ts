import { Result } from './Result';
import { FormulaError } from './FormulaError';

/**
 * Comment s'écrit le nombre qu'une formule calcule, lu dans un nombre modèle,
 * comme les codes de format d'un tableur (`0`, `0,00`) :
 *
 * - fait de zéros, il fixe les décimales (`0` → 2 ; `0,00` → 1,50) ;
 * - avec un autre chiffre, il arrondit à ce pas (`0,5` → au demi, `5` → aux
 *   5 unités), avec ses décimales au plus.
 *
 * Un format ne met en forme que le nombre : l'unité et le texte autour
 * s'écrivent dans le modèle, à côté du calcul.
 */
export interface CalculationFormat {
  /** Le nombre modèle tel que l'auteur du modèle l'a écrit. */
  pattern: string;
  /** Pas d'arrondi. */
  step: number;
  /** Décimales toujours écrites, et au plus. */
  minimumDecimals: number;
  maximumDecimals: number;
}

/** Ce que le document affiche quand le calcul n'a pas de résultat. */
export const MISSING_CALCULATION_RESULT = 'à compléter';

const MODEL_NUMBER = /^\s*(\d+)(?:,(\d+))?\s*$/;

/** Lit un nombre modèle, ou dit en français ce qui ne va pas (position dans le format). */
export function parseCalculationFormat(pattern: string): Result<CalculationFormat, FormulaError> {
  const model = MODEL_NUMBER.exec(pattern);
  if (!model) {
    return Result.failure(
      new FormulaError(
        'FORMAT_NOT_A_MODEL_NUMBER',
        'Le format est un nombre modèle seul, par exemple 0,5 ou 0,00 : l’unité s’écrit dans le texte du modèle.',
        0,
      ),
    );
  }
  const decimals = model[2]?.length ?? 0;
  const value = Number(`${model[1]}.${model[2] ?? '0'}`);
  const fixed = value === 0;
  return Result.success({
    pattern: pattern.trim(),
    step: fixed ? 10 ** -decimals : value,
    minimumDecimals: fixed ? decimals : 0,
    maximumDecimals: decimals,
  });
}

/** Sans format, le résultat s'écrit tel quel, avec deux décimales au plus. */
const AS_IS = { step: 0.01, minimumDecimals: 0, maximumDecimals: 2 };

/**
 * Écrit un résultat comme le format le demande, à la française (virgule
 * décimale, espaces entre les milliers). Pas de résultat : « à compléter »,
 * jamais `NaN` ni `Infinity`.
 */
export function formatCalculationResult(value: number | null, format: CalculationFormat | null): string {
  if (value === null || !Number.isFinite(value)) return MISSING_CALCULATION_RESULT;
  const { step, minimumDecimals, maximumDecimals } = format ?? AS_IS;

  // Douze chiffres significatifs effacent le bruit binaire (1,005 / 0,01 = 100,4999…).
  const rounded = Math.round(Number((value / step).toPrecision(12))) * step;
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: minimumDecimals,
    maximumFractionDigits: maximumDecimals,
  }).format(Object.is(rounded, -0) ? 0 : rounded);
}
