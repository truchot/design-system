import type { FormulaNode } from './formulaTree';
import { parseFrenchNumber } from './parseFrenchNumber';

/**
 * Calcule une formule sur les valeurs d'un document, écrites comme dans un
 * document (« 35 », « 2 450 € ») et rangées par clé de variable.
 *
 * `null` quand le calcul n'a pas de résultat : une donnée absente ou qui ne
 * porte pas de nombre, ou une division par une donnée qui vaut 0. Jamais
 * `NaN` ni `Infinity`.
 */
export function evaluateFormula(tree: FormulaNode, values: Readonly<Record<string, string | undefined>>): number | null {
  switch (tree.kind) {
    case 'number':
      return tree.value;
    case 'variable':
      return parseFrenchNumber(values[tree.key]);
    case 'negate': {
      const operand = evaluateFormula(tree.operand, values);
      return operand === null ? null : -operand;
    }
    case 'binary': {
      const left = evaluateFormula(tree.left, values);
      const right = evaluateFormula(tree.right, values);
      if (left === null || right === null) return null;
      const result = apply(tree.operator, left, right);
      return Number.isFinite(result) ? result : null;
    }
  }
}

function apply(operator: '+' | '-' | '*' | '/', left: number, right: number): number {
  switch (operator) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
      return left * right;
    case '/':
      return right === 0 ? Number.NaN : left / right;
  }
}
