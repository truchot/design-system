/**
 * @deprecated Use StatusIcon with size="md" instead.
 *
 * This file re-exports from the consolidated StatusIcon component
 * for backwards compatibility. All new code should use StatusIcon directly.
 *
 * Migration:
 * ```tsx
 * // Before
 * <StatusBadge variant="success" icon={Check} />
 *
 * // After
 * <StatusIcon variant="success" icon={Check} size="md" />
 * ```
 */
import * as React from "react"
import { LucideIcon } from "../icons"
import { StatusIcon } from "./status-icon"
import type { StatusIconProps } from "./status-icon"

export interface StatusBadgeProps extends Omit<React.ComponentProps<"div">, "children"> {
  icon: LucideIcon
  variant?: StatusIconProps["variant"]
}

/**
 * @deprecated Use `<StatusIcon size="md" />` instead.
 */
function StatusBadge({
  variant = "default",
  icon,
  ...props
}: StatusBadgeProps) {
  return <StatusIcon variant={variant} icon={icon} size="md" {...props} />
}

export { StatusBadge }
