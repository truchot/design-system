/** Bornes du nom d'un calcul, une fois les espaces du bord retirés. */
export const CALCULATION_NAME_LENGTH = { min: 2, max: 60 } as const;

/** Un nom tel qu'on le compare : sans accents, sans casse, apostrophes et espaces unifiés. */
export function normalizeCalculationName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
