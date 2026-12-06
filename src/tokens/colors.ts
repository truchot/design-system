/**
 * Truchot Design System - Branding Colors
 *
 * The UI colors are CSS custom properties (css/tokens.css), shown in Storybook
 * under « Tokens/Couleurs ». What stays here is the official brand palette,
 * extracted from the brand guidelines and kept in hex for exact brand
 * fidelity: no CSS variable exposes it, video tooling consumes it directly.
 */
export const brandingColors = {
  'Vert Menthe': '#40DAB6',
  'Vert Pastel': '#D2F2EA',
  'Bleu Ciel': '#35B5CB',
  'Vert Forêt': '#1A444A',
  'Vert Forêt Foncé': '#0E2B2F',
  'Vert Pistache': '#B4F078',
  'Beige Clair': '#F6F5F0',
  'Beige Moyen': '#E9E9E1',
  'Beige Foncé': '#D2D2CB',
  Rose: '#FDB4CA',
  Mauve: '#D987FD',
  Lavande: '#9A93FD',
} as const;

export type BrandingColors = typeof brandingColors;
