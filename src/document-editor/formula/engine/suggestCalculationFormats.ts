import type { FormulaNode, FormulaQuantity, FormulaVariable } from './formulaTree';

/** Trois formats par nature de résultat, le plus probable d'abord. */
const SUGGESTIONS: Record<FormulaQuantity, readonly string[]> = {
  money: ['0,00', '0', '0,0'],
  hours: ['0,5', '0', '0,0'],
  count: ['0', '0,5', '0,00'],
};

function keysIn(node: FormulaNode): string[] {
  switch (node.kind) {
    case 'number':
      return [];
    case 'variable':
      return [node.key];
    case 'negate':
      return keysIn(node.operand);
    case 'binary':
      return [...keysIn(node.left), ...keysIn(node.right)];
  }
}

/**
 * Les formats proposés pour une formule, selon ce que mesurent ses données :
 * un montant l'emporte (au centime), puis des heures (au demi, comme des
 * jours ou des heures), sinon un nombre entier.
 */
export function suggestCalculationFormats(formula: FormulaNode, variables: readonly FormulaVariable[]): string[] {
  const used = new Set(keysIn(formula));
  const quantities = new Set(variables.filter((v) => used.has(v.key)).map((v) => v.quantity));
  const quantity: FormulaQuantity = quantities.has('money') ? 'money' : quantities.has('hours') ? 'hours' : 'count';
  return [...SUGGESTIONS[quantity]];
}
