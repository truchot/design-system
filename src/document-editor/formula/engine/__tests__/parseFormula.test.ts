import { describe, expect, it } from 'vitest';
import { parseFormula } from '../parseFormula';
import type { FormulaVariable } from '../formulaTree';

const VARIABLES: FormulaVariable[] = [
  { key: 'training_hours', label: 'Nombre d’heures', numeric: true },
  { key: 'training_cost', label: 'Coût de la formation', numeric: true },
  { key: 'training_location', label: 'Lieu de la formation', numeric: false },
];

function tree(source: string) {
  const parsed = parseFormula(source, VARIABLES);
  expect(parsed.isSuccess).toBe(true);
  return parsed.value;
}

function error(source: string) {
  const parsed = parseFormula(source, VARIABLES);
  expect(parsed.isFailure).toBe(true);
  return parsed.error;
}

describe('parseFormula', () => {
  it('reads a decimal comma and the keyboard aliases of × and ÷', () => {
    expect(tree('{{training_hours}} / 7,5')).toEqual({
      kind: 'binary',
      operator: '/',
      left: { kind: 'variable', key: 'training_hours' },
      right: { kind: 'number', value: 7.5 },
    });
    expect(tree('2 * 3')).toEqual(tree('2 × 3'));
    expect(tree('2 − 3')).toEqual(tree('2 - 3'));
  });

  it('multiplies and divides before it adds and subtracts, from left to right', () => {
    expect(tree('1 + 2 × 3')).toEqual({
      kind: 'binary',
      operator: '+',
      left: { kind: 'number', value: 1 },
      right: { kind: 'binary', operator: '*', left: { kind: 'number', value: 2 }, right: { kind: 'number', value: 3 } },
    });
    expect(tree('8 ÷ 4 ÷ 2')).toEqual({
      kind: 'binary',
      operator: '/',
      left: { kind: 'binary', operator: '/', left: { kind: 'number', value: 8 }, right: { kind: 'number', value: 4 } },
      right: { kind: 'number', value: 2 },
    });
  });

  it('reads parentheses and a leading minus', () => {
    expect(tree('(1 + 2) × -3')).toEqual({
      kind: 'binary',
      operator: '*',
      left: { kind: 'binary', operator: '+', left: { kind: 'number', value: 1 }, right: { kind: 'number', value: 2 } },
      right: { kind: 'negate', operand: { kind: 'number', value: 3 } },
    });
  });

  it('says what is missing, and where', () => {
    expect(error('')).toMatchObject({ code: 'FORMULA_EMPTY' });
    expect(error('{{training_hours}} ÷ × 7')).toMatchObject({
      code: 'FORMULA_INCOMPLETE',
      message: 'Il manque un nombre ou une donnée après « ÷ ».',
      position: 21,
    });
    expect(error('(1 + 2')).toMatchObject({ code: 'FORMULA_UNBALANCED_PARENTHESES', message: 'Il manque une parenthèse fermante.' });
    expect(error('1 + 2)')).toMatchObject({ code: 'FORMULA_UNBALANCED_PARENTHESES' });
    expect(error('{{training_hours}} 7')).toMatchObject({
      code: 'FORMULA_MISSING_OPERATOR',
      message: 'Il manque une opération (+, −, × ou ÷) avant « 7 ».',
    });
  });

  it('refuses a key it does not know, and suggests nothing when no label is close', () => {
    expect(error('{{trainng_hours}} ÷ 7').message).toBe('« trainng_hours » n’est pas une donnée connue.');
    expect(error('Durée totale ÷ 7').message).toBe('« Durée totale » n’est pas une donnée connue.');
  });

  it('suggests the closest numeric label, whatever the accents or apostrophe', () => {
    expect(error("cout de la formaton ÷ 7").message).toBe(
      '« cout de la formaton » n’est pas une donnée connue. Vouliez-vous dire « Coût de la formation » ?',
    );
  });

  it('refuses a division by a written 0, but not by a 0 inside a larger number', () => {
    expect(error('{{training_hours}} ÷ 0').code).toBe('FORMULA_DIVISION_BY_ZERO');
    expect(tree('{{training_hours}} ÷ 0,5')).toMatchObject({ right: { kind: 'number', value: 0.5 } });
  });
});
