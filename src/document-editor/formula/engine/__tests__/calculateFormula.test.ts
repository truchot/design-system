import { describe, expect, it } from 'vitest';
import { evaluateFormula } from '../evaluateFormula';
import { calculateFormula } from '../calculateFormula';
import { formatCalculationResult, parseCalculationFormat, type CalculationFormat } from '../calculationFormat';
import { parseFrenchNumber } from '../parseFrenchNumber';
import type { FormulaNode } from '../formulaTree';

const hoursOver = (divisor: number): FormulaNode => ({
  kind: 'binary',
  operator: '/',
  left: { kind: 'variable', key: 'training_hours' },
  right: { kind: 'number', value: divisor },
});

describe('parseFrenchNumber', () => {
  it('reads values as a document writes them', () => {
    expect(parseFrenchNumber('35')).toBe(35);
    expect(parseFrenchNumber('10,5')).toBe(10.5);
    expect(parseFrenchNumber('2 450 €')).toBe(2450);
    expect(parseFrenchNumber('2 450,50 €')).toBe(2450.5);
    expect(parseFrenchNumber('1.234,5')).toBe(1234.5);
    expect(parseFrenchNumber('7.5')).toBe(7.5);
    expect(parseFrenchNumber('35 h')).toBe(35);
  });

  it('finds no number where there is none', () => {
    expect(parseFrenchNumber(undefined)).toBeNull();
    expect(parseFrenchNumber('')).toBeNull();
    expect(parseFrenchNumber('à définir')).toBeNull();
    expect(parseFrenchNumber('1,2,3')).toBeNull();
  });
});

describe('evaluateFormula', () => {
  it('computes on the dossier values', () => {
    expect(evaluateFormula(hoursOver(7), { training_hours: '35' })).toBe(5);
    expect(evaluateFormula({ kind: 'negate', operand: { kind: 'number', value: 2 } }, {})).toBe(-2);
  });

  it('has no result for missing data or a division by a 0 from the dossier', () => {
    expect(evaluateFormula(hoursOver(7), {})).toBeNull();
    expect(evaluateFormula(hoursOver(7), { training_hours: 'à définir' })).toBeNull();
    const perTrainee: FormulaNode = {
      kind: 'binary',
      operator: '/',
      left: { kind: 'number', value: 100 },
      right: { kind: 'variable', key: 'training_attendees_count' },
    };
    expect(evaluateFormula(perTrainee, { training_attendees_count: '0' })).toBeNull();
  });
});

const format = (pattern: string): CalculationFormat => {
  const parsed = parseCalculationFormat(pattern);
  if (parsed.isFailure) throw new Error(parsed.error.message);
  return parsed.value;
};

describe('parseCalculationFormat', () => {
  it('reads a rounding step or fixed decimals from the model number', () => {
    expect(format('0,5')).toMatchObject({ step: 0.5, minimumDecimals: 0, maximumDecimals: 1 });
    expect(format('0,00')).toMatchObject({ step: 0.01, minimumDecimals: 2, maximumDecimals: 2 });
    expect(format('0')).toMatchObject({ step: 1, minimumDecimals: 0, maximumDecimals: 0 });
    expect(format('5')).toMatchObject({ step: 5, minimumDecimals: 0, maximumDecimals: 0 });
    expect(format(' 0,25 ')).toMatchObject({ step: 0.25, minimumDecimals: 0, maximumDecimals: 2 });
  });

  it('refuses anything but a model number: words, units, empty', () => {
    for (const pattern of ['jours', '0,5 jour', '0,00 €', 'soit 0', '', '0,5|1']) {
      const parsed = parseCalculationFormat(pattern);
      expect(parsed.isFailure && parsed.error.code).toBe('FORMAT_NOT_A_MODEL_NUMBER');
    }
  });
});

describe('formatCalculationResult', () => {
  it('rounds to the step of the format and writes a decimal comma', () => {
    expect(formatCalculationResult(5.3, format('0,5'))).toBe('5,5');
    expect(formatCalculationResult(5.2, format('0,5'))).toBe('5');
    expect(formatCalculationResult(5.26, format('0,1'))).toBe('5,3');
    expect(formatCalculationResult(5.5, format('0'))).toBe('6');
    expect(formatCalculationResult(12, format('5'))).toBe('10');
    expect(formatCalculationResult(1.005, format('0,00'))).toBe('1,01');
    expect(formatCalculationResult(250, format('0,00'))).toBe('250,00');
    expect(formatCalculationResult(-0.2, format('0'))).toBe('0');
  });

  it('writes as is, with two decimals at most, when there is no format', () => {
    expect(formatCalculationResult(1 / 3, null)).toBe('0,33');
    expect(formatCalculationResult(5, null)).toBe('5');
  });

  it('writes « à compléter » when there is no result', () => {
    expect(formatCalculationResult(null, format('0,5'))).toBe('à compléter');
    expect(formatCalculationResult(Number.NaN, null)).toBe('à compléter');
  });
});

describe('calculateFormula', () => {
  it('computes a calculation on a dossier and writes it in its format', () => {
    expect(calculateFormula({ formula: hoursOver(7), format: format('0,5') }, { training_hours: '10,5' })).toBe('1,5');
    expect(calculateFormula({ formula: hoursOver(7), format: null }, {})).toBe('à compléter');
  });
});
