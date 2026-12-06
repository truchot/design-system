import * as React from "react"
import { cn } from "../utils"
import { SectionHeader } from "./section-header"

export interface WorkflowSectionProps {
  /** Section title */
  title: string
  /** Completed items count (badge numerator) */
  completedCount: number
  /** Total items count (badge denominator) */
  totalCount: number
  /** Message shown when no children are provided */
  emptyMessage?: string
  /** WorkflowStepCards or other content */
  children: React.ReactNode
  className?: string
}

/**
 * WorkflowSection — Organism: section wrapper with SectionHeader + step cards
 *
 * Exact reproduction from `TrainingPreparationSection.tsx` etc. in the app.
 * Container: `space-y-3 border p-4 rounded-lg`.
 *
 * @example
 * ```tsx
 * <WorkflowSection title="Préparer sa formation" completedCount={3} totalCount={7}>
 *   <WorkflowStepCard step={step1} />
 *   <WorkflowStepCard step={step2} />
 * </WorkflowSection>
 * ```
 */
export function WorkflowSection({
  title,
  completedCount,
  totalCount,
  emptyMessage,
  children,
  className,
}: WorkflowSectionProps) {
  const hasChildren = React.Children.count(children) > 0

  return (
    <div className={cn("space-y-3 border p-4 rounded-lg", className)}>
      <SectionHeader
        title={title}
        completedCount={completedCount}
        totalCount={totalCount}
      />
      {hasChildren ? (
        children
      ) : emptyMessage ? (
        <div className="text-center py-8 px-4">
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : null}
    </div>
  )
}
