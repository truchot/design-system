/**
 * Library-agnostic icon typing for @truchot/design-system/icons.
 *
 * Consumers type icon-valued props/fields with `IconType` and never depend on
 * the backing library (@phosphor-icons/react) directly.
 */
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

/**
 * A renderable icon component.
 * Accepts the props used across the app (`className`, `size`, `weight`, …).
 */
export type IconType = PhosphorIcon;

/**
 * @deprecated Use `IconType`. Kept for source compatibility so the
 * lucide-react → @truchot/design-system/icons migration is a pure import-specifier rewrite.
 */
export type LucideIcon = IconType;
