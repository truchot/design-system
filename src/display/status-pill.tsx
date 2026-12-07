import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { type LucideIcon } from '../icons'

import { cn } from "../utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip"

/**
 * StatusPill — a tokenized text-label status pill.
 *
 * The counterpart to `StatusIcon` (icon-only): a colored label pill for
 * statuses, roles, categories, etc. Callers map their domain enum to a
 * semantic `tone` and a `label`; they never hardcode colors.
 *
 * - `shape`: `pill` (rounded-full, default) or `rounded` (role / permission tags).
 * - `dot`: leading tone-colored dot (member/status pills).
 * - `icon`: leading icon (submission/validation pills).
 * - `tooltip`: wraps the pill in a tooltip (e.g. a rejection reason).
 */
const statusPillVariants = cva(
  "inline-flex items-center gap-2 border px-2 py-1 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        success: "border-success/20 bg-success/8 text-success-strong",
        warning: "border-warning/20 bg-warning/8 text-warning-strong",
        danger: "border-destructive/20 bg-destructive/8 text-destructive-strong",
        info: "border-info/20 bg-info/8 text-info-strong",
        brand: "border-brand/20 bg-brand/8 text-brand-strong",
        neutral: "border-border bg-secondary text-secondary-foreground",
      },
      shape: {
        pill: "rounded-full",
        rounded: "rounded-xs",
      },
    },
    defaultVariants: {
      tone: "neutral",
      shape: "pill",
    },
  }
)

/**
 * Marker (dot / icon) color — the tone's main "selected color", a step
 * brighter than the `-strong` label text.
 */
const markerColor: Record<
  NonNullable<VariantProps<typeof statusPillVariants>["tone"]>,
  string
> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  info: "text-info",
  brand: "text-brand",
  neutral: "text-muted-foreground",
}

export interface StatusPillProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">,
    VariantProps<typeof statusPillVariants> {
  /** The pill text. */
  label: React.ReactNode
  /** Leading tone-colored dot. */
  dot?: boolean
  /** Leading icon (mutually complementary with `dot`). */
  icon?: LucideIcon
  /** Wraps the pill in a tooltip when set (e.g. a rejection reason). */
  tooltip?: React.ReactNode
}

const StatusPill = React.forwardRef<HTMLSpanElement, StatusPillProps>(
  ({ className, tone = "neutral", shape, label, dot, icon: Icon, tooltip, ...props }, ref) => {
    const marker = markerColor[tone ?? "neutral"]
    const pill = (
      <span
        ref={ref}
        className={cn(statusPillVariants({ tone, shape }), className)}
        {...props}
      >
        {dot && (
          <span
            className={cn("size-2 shrink-0 rounded-full bg-current", marker)}
            aria-hidden="true"
          />
        )}
        {Icon && (
          <Icon className={cn("size-3.5 shrink-0", marker)} aria-hidden="true" />
        )}
        {label}
      </span>
    )

    if (tooltip == null) return pill

    return (
      <Tooltip>
        <TooltipTrigger asChild>{pill}</TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    )
  }
)
StatusPill.displayName = "StatusPill"

export { StatusPill, statusPillVariants }
