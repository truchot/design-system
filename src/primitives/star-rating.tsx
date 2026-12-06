"use client"

import * as React from "react"
import { Star, type LucideIcon } from '../icons'

import { cn } from "../utils"

/** Filled-star color: `warning` (default orange) or a two-stop gradient. */
export type StarRatingColor =
  | "warning"
  | "rose-mauve"
  | "mauve-lavande"
  | "mint-sky"

/**
 * Gradient endpoints (start → end) as design tokens (tokens.css). The per-star
 * color is interpolated in CSS via color-mix(), so no raw color values live in
 * the component.
 */
const STAR_GRADIENTS: Record<
  Exclude<StarRatingColor, "warning">,
  readonly [string, string]
> = {
  "rose-mauve": ["var(--star-rose)", "var(--star-mauve)"],
  "mauve-lavande": ["var(--star-mauve)", "var(--star-lavande)"],
  "mint-sky": ["var(--star-mint)", "var(--star-sky)"],
}

export interface StarRatingProps {
  value: number
  max?: number
  onChange?: (value: number) => void
  readOnly?: boolean
  disabled?: boolean
  /** Show a trailing `value/max` label. */
  showValue?: boolean
  /** Override the star icon. */
  icon?: LucideIcon
  /** Filled-star color. `warning` (default) or a gradient spread across the row. */
  colorVariant?: StarRatingColor
  className?: string
}

/**
 * StarRating — a tokenized 0..max star rating input/display.
 *
 * Interactive when `onChange` is set and not read-only/disabled; otherwise a
 * static display. Replaces the domain `DynamicRatingField` copies (with their
 * `fill-yellow-400`/`text-gray-300` literals).
 *
 * `colorVariant` tints the filled stars: the default `warning` (orange), or a
 * two-stop gradient (`rose-mauve`, `mauve-lavande`, `mint-sky`) interpolated
 * across the row. Disabled always renders neutral.
 */
export function StarRating({
  value,
  max = 5,
  onChange,
  readOnly = false,
  disabled = false,
  showValue = false,
  icon: Icon = Star,
  colorVariant = "warning",
  className,
}: StarRatingProps) {
  const interactive = !readOnly && !disabled && !!onChange
  const filledClass = disabled
    ? "fill-muted-foreground text-muted-foreground"
    : "fill-warning text-warning"
  const gradient =
    colorVariant !== "warning" && !disabled ? STAR_GRADIENTS[colorVariant] : null

  return (
    <div className={cn("flex items-center gap-1", disabled && "opacity-50", className)}>
      {Array.from({ length: max }, (_, i) => {
        const starValue = i + 1
        const filled = starValue <= value
        const gradColor =
          gradient && filled
            ? `color-mix(in oklab, ${gradient[1]} ${
                max > 1 ? Math.round((i / (max - 1)) * 100) : 0
              }%, ${gradient[0]})`
            : null
        return (
          <button
            key={starValue}
            type="button"
            aria-label={`${starValue}/${max}`}
            disabled={disabled || readOnly}
            onClick={interactive ? () => onChange?.(starValue) : undefined}
            className={cn(
              "rounded p-0.5 transition-transform",
              interactive ? "cursor-pointer hover:scale-110" : "cursor-default"
            )}
          >
            <Icon
              // Phosphor ne remplit pas via `fill-*` : seul le poids `fill` dessine l'étoile pleine.
              weight={filled ? "fill" : "regular"}
              className={cn(
                "size-6",
                filled
                  ? gradColor
                    ? "fill-current"
                    : filledClass
                  : "text-muted-foreground",
                interactive && !filled && !gradient && "hover:text-warning"
              )}
              style={gradColor ? { color: gradColor } : undefined}
            />
          </button>
        )
      })}
      {showValue && value > 0 && (
        <span className="text-muted-foreground ml-2 text-sm tabular-nums">
          {value}/{max}
        </span>
      )}
    </div>
  )
}
