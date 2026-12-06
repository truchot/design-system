/**
 * Le nombre que porte une valeur écrite comme dans un document : « 35 »,
 * « 10,5 », « 2 450 € », « 1 234,50 », « 7.5 ». `null` si elle n'en porte pas.
 * La virgule est le séparateur décimal ; avec une virgule, un point sépare les
 * milliers.
 */
export function parseFrenchNumber(value: string | undefined): number | null {
  if (value === undefined) return null;
  const digits = value.replace(/[^\d,.\-]/g, '');
  if (!/\d/.test(digits)) return null;
  const normalized = digits.includes(',') ? digits.replace(/\./g, '').replace(',', '.') : digits;
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  return Number(normalized);
}
