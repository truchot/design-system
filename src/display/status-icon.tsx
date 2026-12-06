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
        completed: "bg-green-100 border-green-300",
        "in-progress": "bg-yellow-100 border-yellow-300",
        pending: "bg-red-100 border-red-300",
        blocked: "bg-transparent border-gray-200",
        // Semantic statuses
        success: "bg-green-100 border-green-300",
        error: "bg-red-100 border-red-300",
        warning: "bg-yellow-100 border-yellow-300",
        info: "bg-blue-100 border-blue-300",
        default: "bg-gray-100 border-gray-300",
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
  completed: "text-green-700",
  "in-progress": "text-yellow-600",
  pending: "text-red-600",
  blocked: "text-gray-400",
  success: "text-green-700",
  error: "text-red-700",
  warning: "text-yellow-700",
  info: "text-blue-700",
  default: "text-gray-700",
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
