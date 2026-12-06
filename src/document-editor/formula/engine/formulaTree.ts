/** Les quatre opérations, quelle que soit la façon de les taper (`×` ou `*`, `÷` ou `/`, `−` ou `-`). */
export type FormulaOperator = '+' | '-' | '*' | '/';

/**
 * Une formule analysée : c'est cet arbre qu'on enregistre et qu'on calcule,
 * jamais le texte tapé. Une donnée y est désignée par sa clé de variable.
 */
export type FormulaNode =
  | { kind: 'number'; value: number }
  | { kind: 'variable'; key: string }
  | { kind: 'negate'; operand: FormulaNode }
  | { kind: 'binary'; operator: FormulaOperator; left: FormulaNode; right: FormulaNode };

/** Ce que mesure une donnée chiffrée : des heures, un montant, ou un compte (participants, jours de préavis). */
export type FormulaQuantity = 'hours' | 'money' | 'count';

/**
 * Une donnée qu'une formule peut citer : sa clé `{{clé}}`, son libellé, si
 * c'est un nombre, et ce qu'elle mesure (d'où viennent les formats proposés).
 */
export interface FormulaVariable {
  key: string;
  label: string;
  numeric: boolean;
  quantity?: FormulaQuantity;
}
