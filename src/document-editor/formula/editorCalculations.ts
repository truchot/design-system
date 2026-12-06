import type { FormulaVariable } from './engine/formulaTree';

/** Un calcul enregistré, tel que l'éditeur le montre et le modifie. */
export interface EditorCalculation {
  id: string;
  /** La clé que les documents citent : `{{calc_…}}`. */
  key: string;
  name: string;
  /** La formule telle qu'on l'a écrite, format compris : `{{heures}} ÷ 7 .format("0,5")`. */
  source: string;
}

/** Ce que l'enregistrement d'un calcul a donné : le calcul, ou le refus à montrer. */
export type CalculationOutcome = { ok: true; calculation: EditorCalculation } | { ok: false; message: string };

/**
 * Les données qu'une formule peut citer, et un jeu de valeurs d'exemple pour
 * montrer ce que donne la formule pendant qu'on l'écrit. Fournies par
 * l'application : l'éditeur ne connaît aucun métier.
 */
export interface FormulaCatalog {
  variables: readonly FormulaVariable[];
  /** Une valeur par donnée chiffrée, écrite comme on l'écrit en français (`2100`, `7,5`). */
  exampleValues: Readonly<Record<string, string>>;
}

/**
 * Les calculs, tels que l'éditeur s'en sert : ceux qui sont enregistrés, de
 * quoi en enregistrer ou en modifier un, et le catalogue des données. Sans eux,
 * l'éditeur n'offre pas « Formule ».
 */
export interface EditorCalculations {
  saved: readonly EditorCalculation[];
  catalog: FormulaCatalog;
  save(input: { name: string; source: string }): Promise<CalculationOutcome>;
  update(input: { calculationId: string; name?: string; source?: string }): Promise<CalculationOutcome>;
  /** Un exemple de nom de calcul, pris dans le métier de l'application. */
  namePlaceholder?: string;
}
