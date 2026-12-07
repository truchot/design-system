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
 * Badge is always purple: `bg-brand/15 text-brand-strong border-brand/30`.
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
        <Badge className="text-sm bg-brand/15 text-brand-strong border-1 border-brand/30">
          {completedCount}/{totalCount}
        </Badge>
      )}
    </div>
  )
}
