import { describe, expect, it } from 'vitest';
import { analyseFormula, describeCalculation, formulaData, suggestData } from '../formulaComposerModel';
import { trainingFormulaCatalog as catalog } from '../../__fixtures__/trainingCatalog';

describe('formulaComposerModel', () => {
  it('gives every numeric data an example value', () => {
    const missing = formulaData(catalog).filter((data) => catalog.exampleValues[data.key] === undefined);
    expect(missing).toEqual([]);
  });

  it('offers numeric data whose label holds the typed word, without accents or case', () => {
    expect(suggestData(catalog, 'HEU').map((data) => data.label)).toEqual(['Nombre d’heures']);
    expect(suggestData(catalog, 'cout').map((data) => data.label)).toEqual(['Coût unitaire', 'Coût de la formation', 'Coût du bilan']);
    expect(suggestData(catalog, '').length).toBe(formulaData(catalog).length);
  });

  it('has neither error nor result for an empty formula', () => {
    expect(analyseFormula(catalog, '  ', null)).toEqual({ error: null, result: null, formats: [] });
  });

  it('places a formula error in the formula and a format error in the format', () => {
    expect(analyseFormula(catalog, '{{training_hours}} ÷', null).error).toEqual({
      message: 'Il manque un nombre ou une donnée après « ÷ ».',
      at: 20,
      inFormat: false,
    });
    const badFormat = analyseFormula(catalog, '{{training_hours}} ÷ 7', '0,5 jours');
    expect(badFormat.error?.inFormat).toBe(true);
    expect(badFormat.formats.map((choice) => choice.format)).toEqual(['0,5', '0', '0,0']);
  });

  it('describes a saved calculation with the labels of its data', () => {
    expect(describeCalculation(catalog, '({{training_cost}} − {{advance_payment}}) ÷ 2 .format("0,00")')).toEqual({
      formula: '(Coût de la formation − Acompte) ÷ 2',
      format: '0,00',
    });
  });
});
