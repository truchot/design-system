import * as React from "react"
import { type LucideIcon } from "../icons"
import { cn } from "../utils"

export type ModuleIconSize = "sm" | "md" | "lg"

export interface ModuleIconProps {
  /** Lucide icon component to render */
  icon: LucideIcon
  /** Size variant: sm=24px, md=32px (default), lg=40px */
  size?: ModuleIconSize
  /** Disabled state: transparent background with border */
  disabled?: boolean
  className?: string
}

const sizeMap: Record<ModuleIconSize, { container: string; icon: string }> = {
  sm: { container: "size-6", icon: "w-3 h-3" },
  md: { container: "size-8", icon: "w-4 h-4" },
  lg: { container: "size-10", icon: "w-5 h-5" },
}

/**
 * ModuleIcon — Atomic icon container for workflow steps
 *
 * Displays a Lucide icon inside a rounded square container.
 * Exact reproduction of the pattern from `ModuleIcon.tsx` in the app.
 *
 * @example Default
 * ```tsx
 * <ModuleIcon icon={Search} />
 * ```
 *
 * @example Disabled
 * ```tsx
 * <ModuleIcon icon={Lock} disabled />
 * ```
 *
 * @example Small size
 * ```tsx
 * <ModuleIcon icon={Users} size="sm" />
 * ```
 */
export function ModuleIcon({
  icon: Icon,
  size = "md",
  disabled = false,
  className,
}: ModuleIconProps) {
  const { container, icon } = sizeMap[size]

  return (
    <figure
      className={cn(
        "rounded-sm flex items-center justify-center",
        container,
        disabled
          ? "bg-transparent border border-black/10"
          : "bg-background",
        className
      )}
    >
      <Icon className={cn(icon, "text-foreground")} />
    </figure>
  )
}
