export type FormulaErrorCode =
  | 'FORMULA_EMPTY'
  | 'FORMULA_INCOMPLETE'
  | 'FORMULA_MISSING_OPERATOR'
  | 'FORMULA_UNBALANCED_PARENTHESES'
  | 'FORMULA_UNKNOWN_DATA'
  | 'FORMULA_NOT_A_NUMBER'
  | 'FORMULA_DIVISION_BY_ZERO'
  | 'FORMAT_SYNTAX'
  | 'FORMAT_NOT_A_MODEL_NUMBER';

/**
 * Une formule (ou son format) que l'auteur du modèle a mal écrite. Le message, en
 * français, dit quoi corriger ; `position` est l'index du caractère en cause.
 */
export class FormulaError extends Error {
  constructor(
    readonly code: FormulaErrorCode,
    message: string,
    readonly position: number,
  ) {
    super(message);
    this.name = 'FormulaError';
  }
}

/** La même erreur, décalée de `offset` caractères : un format lu à part, replacé dans sa formule. */
export function shiftFormulaError(error: FormulaError, offset: number): FormulaError {
  return new FormulaError(error.code, error.message, error.position + offset);
}
