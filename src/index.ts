/**
 * @truchot/design-system
 *
 * Truchot design system: shared UI for Owlic, the LMS and other applications.
 * All UI primitives, tokens, and utilities exported from a single entry point.
 */

// ─── Tokens ───
export * from './tokens';

// ─── Utilities ───
export { cn } from './utils';
export { useIsMobile } from './utils/hooks';
export { CspNonceProvider, useCspNonce } from './utils/csp-nonce';

// ─── Primitives ───
export * from './primitives';

// ─── Typography ───
export * from './typography';

// ─── Display ───
export * from './display';

// ─── Overlays ───
export * from './overlays';

// ─── Rich text editors (block toolbar, block actions) ───
export * from './editor';

// ─── Feedback ───
export * from './feedback';

// ─── Navigation ───
export * from './navigation';

// ─── Data ───
export * from './data';

// ─── Layout ───
export * from './layout';

// ─── Icons ───
export * from './icons';

// `Table` collides between the data-table component (./display) and the
// `Table` icon re-exported via @truchot/design-system/icons. The component wins in this barrel;
// the icon stays reachable from `@truchot/design-system/icons` directly.
export { Table } from './display';

// ─── Decorative ───
export * from './decorative';

