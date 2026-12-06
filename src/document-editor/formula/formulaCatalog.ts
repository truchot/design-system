import { createContext, useContext } from 'react';
import type { FormulaCatalog } from './editorCalculations';

const EMPTY_CATALOG: FormulaCatalog = { variables: [], exampleValues: {} };

/** Le catalogue des données des formules, posé par l'éditeur de document. */
export const FormulaCatalogContext = createContext<FormulaCatalog>(EMPTY_CATALOG);

export function useFormulaCatalog(): FormulaCatalog {
  return useContext(FormulaCatalogContext);
}
