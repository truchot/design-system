import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { LucideIcon } from "../icons"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../primitives/tooltip"

import { cn } from "../utils"

/**
 * Unified variant system for status icons.
 *
 * Covers workflow statuses (completed, in-progress, pending, blocked)
 * and semantic statuses (success, error, warning, info, default).
 */
const statusIconVariants = cva(
  "rounded-full border flex items-center justify-center shrink-0 transition-colors",
  {
    variants: {
      variant: {
        // Workflow statuses
        completed: "bg-success/15 border-success/30",
        "in-progress": "bg-warning/15 border-warning/30",
        pending: "bg-destructive/15 border-destructive/30",
        blocked: "bg-transparent border-border",
        // Semantic statuses
        success: "bg-success/15 border-success/30",
        error: "bg-destructive/15 border-destructive/30",
        warning: "bg-warning/15 border-warning/30",
        info: "bg-info/15 border-info/30",
        default: "bg-muted border-border",
      },
      size: {
        xs: "size-4",
        sm: "size-6",
        md: "size-7",
      },
      position: {
        inline: "",
        absolute: "absolute -top-1.5 -right-1.5",
        "absolute-inset": "absolute top-2 right-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
      position: "inline",
    },
  }
)

const statusIconColorVariants: Record<NonNullable<StatusIconVariant>, string> = {
  completed: "text-success-strong",
  "in-progress": "text-warning-strong",
  pending: "text-destructive-strong",
  blocked: "text-muted-foreground",
  success: "text-success-strong",
  error: "text-destructive-strong",
  warning: "text-warning-strong",
  info: "text-info-strong",
  default: "text-foreground",
}

type StatusIconVariant = VariantProps<typeof statusIconVariants>["variant"]

export interface StatusIconProps
  extends Omit<React.ComponentProps<"div">, "children">,
    VariantProps<typeof statusIconVariants> {
  icon: LucideIcon
  tooltip?: string
}

/**
 * StatusIcon - Unified status indicator component
 *
 * Displays an icon inside a colored circle driven by status variants.
 * Replaces the former StatusIconBadge and StatusBadge components.
 *
 * @param variant  - Status variant (completed, in-progress, pending, blocked, success, error, warning, info, default)
 * @param size     - Circle size: "xs" (16px), "sm" (24px) or "md" (28px). Default "sm".
 * @param position - "inline" (default) or "absolute" (top-right corner of a relative parent)
 * @param tooltip  - Optional tooltip text on hover
 *
 * @example Inline usage
 * ```tsx
 * <StatusIcon variant="success" icon={Check} />
 * ```
 *
 * @example Absolute badge on a card
 * ```tsx
 * <Card className="relative">
 *   <StatusIcon variant="completed" icon={Check} position="absolute" />
 *   <CardContent>...</CardContent>
 * </Card>
 * ```
 *
 * @example With tooltip
 * ```tsx
 * <StatusIcon variant="warning" icon={AlertTriangle} tooltip="Action requise" />
 * ```
 */
function StatusIcon({
  className,
  variant = "default",
  size = "sm",
  position = "inline",
  icon: Icon,
  tooltip,
  ...props
}: StatusIconProps) {
  const resolvedVariant = variant || "default"
  const iconSize = size === "md" ? "size-3.5" : size === "xs" ? "size-2.5" : "size-4"

  const iconElement = (
    <div
      className={cn(
        statusIconVariants({ variant: resolvedVariant, size, position }),
        className
      )}
      {...props}
    >
      <Icon className={cn(iconSize, statusIconColorVariants[resolvedVariant])} />
    </div>
  )

  if (!tooltip) {
    return iconElement
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {iconElement}
        </TooltipTrigger>
        <TooltipContent>
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export { StatusIcon, statusIconVariants, statusIconColorVariants }
