/**
 * @deprecated Use StatusIcon with position="absolute" instead.
 *
 * This file re-exports from the consolidated StatusIcon component
 * for backwards compatibility. All new code should use StatusIcon directly.
 *
 * Migration:
 * ```tsx
 * // Before
 * <StatusIconBadge variant="completed" icon={Check} />
 *
 * // After
 * <StatusIcon variant="completed" icon={Check} position="absolute" />
 * ```
 */
import * as React from "react"
import { LucideIcon } from "../icons"
import { StatusIcon, statusIconVariants, statusIconColorVariants } from "./status-icon"
import type { StatusIconProps } from "./status-icon"

export { statusIconVariants as statusIconBadgeVariants, statusIconColorVariants }

export interface StatusIconBadgeProps extends Omit<React.ComponentProps<"div">, "children"> {
  icon: LucideIcon
  variant?: StatusIconProps["variant"]
}

/**
 * @deprecated Use `<StatusIcon position="absolute" />` instead.
 */
function StatusIconBadge({
  variant = "default",
  icon,
  ...props
}: StatusIconBadgeProps) {
  return <StatusIcon variant={variant} icon={icon} position="absolute" {...props} />
}

export { StatusIconBadge }
