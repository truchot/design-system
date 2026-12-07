import * as React from "react"
import { cn } from "../utils"
import { Badge } from "../primitives/badge"

export interface SectionHeaderProps {
  /** Section title */
  title: string
  /** Number of completed items (shown in badge) */
  completedCount?: number
  /** Total number of items (shown in badge) */
  totalCount?: number
  className?: string
}

/**
 * SectionHeader — Molecule: title + completion badge
 *
 * Exact reproduction from `SectionHeader.tsx` in the app.
 * Badge in the brand colour: `bg-brand/6 border-brand/15` in light mode, `bg-brand/15 border-brand/30`
 * in dark mode, so that it weighs the same next to the title in both themes.
 *
 * @example
 * ```tsx
 * <SectionHeader title="Préparer le lancement" completedCount={3} totalCount={7} />
 * ```
 */
export function SectionHeader({
  title,
  completedCount,
  totalCount,
  className,
}: SectionHeaderProps) {
  const showBadge = completedCount !== undefined && totalCount !== undefined

  return (
    <div className={cn("flex items-center justify-between", className)}>
      <h3 className="text-lg font-medium">{title}</h3>
      {showBadge && (
        <Badge className="text-sm bg-brand/6 text-brand-strong border-1 border-brand/15 dark:bg-brand/15 dark:border-brand/30">
          {completedCount}/{totalCount}
        </Badge>
      )}
    </div>
  )
}
