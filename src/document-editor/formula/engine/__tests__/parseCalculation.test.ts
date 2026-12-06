import { describe, expect, it } from 'vitest';
import { parseCalculation } from '../parseCalculation';
import { suggestCalculationFormats } from '../suggestCalculationFormats';
import type { FormulaVariable } from '../formulaTree';

const VARIABLES: FormulaVariable[] = [
  { key: 'training_hours', label: 'Nombre d’heures', numeric: true, quantity: 'hours' },
  { key: 'training_cost', label: 'Coût de la formation', numeric: true, quantity: 'money' },
  { key: 'training_attendees_count', label: 'Nombre de stagiaires', numeric: true, quantity: 'count' },
  { key: 'training_location', label: 'Lieu de la formation', numeric: false },
];

const errorOf = (source: string) => {
  const parsed = parseCalculation(source, VARIABLES);
  return parsed.isFailure ? { code: parsed.error.code, position: parsed.error.position } : null;
};

describe('parseCalculation', () => {
  it('reads a formula with no format', () => {
    const parsed = parseCalculation('{{training_hours}} ÷ 7', VARIABLES);
    expect(parsed.isSuccess && parsed.value.format).toBeNull();
  });

  it('reads the format at the end, in straight, curly or French quotes', () => {
    for (const call of ['.format("0,5")', '.format(“0,5”)', '.format(« 0,5 »)']) {
      const parsed = parseCalculation(`{{training_hours}} ÷ 7 ${call}`, VARIABLES);
      expect(parsed.isSuccess && parsed.value.format?.step).toBe(0.5);
    }
  });

  it('places a format error in the whole formula', () => {
    const source = '{{training_hours}} ÷ 7 .format("0,5 jour")';
    expect(errorOf(source)).toEqual({ code: 'FORMAT_NOT_A_MODEL_NUMBER', position: source.indexOf('0,5') });
  });

  it('asks for the format at the end, between quotes', () => {
    expect(errorOf('{{training_hours}} ÷ 7 .format(0,5)')).toMatchObject({ code: 'FORMAT_SYNTAX' });
    expect(errorOf('{{training_hours}} .format("0") ÷ 7')).toMatchObject({ code: 'FORMAT_SYNTAX' });
  });

  it('still refuses a wrong formula before its format', () => {
    expect(errorOf('{{training_hours}} ÷ .format("0")')).toMatchObject({ code: 'FORMULA_INCOMPLETE' });
  });
});

describe('suggestCalculationFormats', () => {
  const suggestionsFor = (source: string) => {
    const parsed = parseCalculation(source, VARIABLES);
    return parsed.isSuccess ? suggestCalculationFormats(parsed.value.formula, VARIABLES) : null;
  };

  it('suggests by what the data measure, an amount first, then hours', () => {
    expect(suggestionsFor('{{training_cost}} ÷ {{training_hours}}')).toEqual(['0,00', '0', '0,0']);
    expect(suggestionsFor('{{training_hours}} × {{training_attendees_count}}')).toEqual(['0,5', '0', '0,0']);
    expect(suggestionsFor('-(2 + 3)')).toEqual(['0', '0,5', '0,00']);
  });
});

describe('splitCalculationSource / calculationSource', () => {
  it('splits a source into its formula and its format, and joins them back', async () => {
    const { splitCalculationSource, calculationSource } = await import('../parseCalculation');
    expect(splitCalculationSource('{{training_hours}} ÷ 7 .format("0,5")')).toEqual({
      formula: '{{training_hours}} ÷ 7',
      format: '0,5',
    });
    expect(splitCalculationSource(' {{training_hours}} ÷ 7 ')).toEqual({ formula: '{{training_hours}} ÷ 7', format: null });
    expect(calculationSource(' {{training_hours}} ÷ 7 ', '0,5')).toBe('{{training_hours}} ÷ 7 .format("0,5")');
    expect(calculationSource('{{training_hours}} ÷ 7', null)).toBe('{{training_hours}} ÷ 7');
  });
});
