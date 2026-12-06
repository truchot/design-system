"use client"

import * as React from "react"
import { GripHorizontal, GripVertical } from '../icons'

import { cn } from "../utils"

export interface DragHandleProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  orientation?: "vertical" | "horizontal"
  /** Accessible label, e.g. "Réordonner le champ". */
  label: string
}

/**
 * DragHandle — the reorder grip affordance.
 *
 * A focusable button that owns the a11y contract and hover/grab token styling;
 * spread your dnd-kit `listeners`/`attributes` onto it. Replaces the inline
 * `role="button"` + tabIndex grip copies.
 */
export const DragHandle = React.forwardRef<HTMLButtonElement, DragHandleProps>(
  ({ orientation = "vertical", label, disabled, className, ...props }, ref) => {
    const Icon = orientation === "horizontal" ? GripHorizontal : GripVertical
    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        disabled={disabled}
        className={cn(
          "text-muted-foreground hover:text-foreground hover:bg-muted inline-flex items-center rounded p-1 transition-colors",
          disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-grab active:cursor-grabbing",
          className
        )}
        {...props}
      >
        <Icon className="size-4" />
      </button>
    )
  }
)
DragHandle.displayName = "DragHandle"
