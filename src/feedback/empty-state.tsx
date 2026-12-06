import * as React from "react"
import { type LucideIcon } from "../icons"
import { cn } from "../utils"

export interface EmptyStateProps {
  /** Custom illustration (SVG component, img element, etc.) — takes precedence over icon */
  illustration?: React.ReactNode
  /** Lucide icon fallback — rendered in a circular muted background when no illustration */
  icon?: LucideIcon
  /** Main title */
  title: string
  /** Description — string or ReactNode for rich content (multiple paragraphs) */
  description: React.ReactNode
  /** Optional CTA or action slot */
  action?: React.ReactNode
  className?: string
}

/**
 * EmptyState — Molecule: illustration/icon + title + description + optional CTA
 *
 * Reproduction from the dashboard empty state pattern after onboarding.
 * Supports two visual modes:
 * - **Illustration** (preferred): custom SVG or img via `illustration` prop
 * - **Icon** (fallback): Lucide icon in a `rounded-full bg-muted` circle
 *
 * @example With illustration (dashboard pattern)
 * ```tsx
 * <EmptyState
 *   illustration={<img src="/images/illustration-dossier.svg" width={159} height={160} alt="" />}
 *   title="Créez votre première action de formation"
 *   description={
 *     <>
 *       <p>Définissez vos objectifs, ajoutez vos sessions.</p>
 *       <p>On vous guide pas à pas.</p>
 *     </>
 *   }
 *   action={<Button>Créer un dossier</Button>}
 * />
 * ```
 *
 * @example With icon (fallback)
 * ```tsx
 * <EmptyState
 *   icon={FolderOpen}
 *   title="Aucun dossier"
 *   description="Créez votre premier dossier de formation."
 *   action={<Button>Créer un dossier</Button>}
 * />
 * ```
 */
export function EmptyState({
  illustration,
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4 text-center", className)}>
      {illustration ? (
        illustration
      ) : Icon ? (
        <div className="rounded-full bg-muted p-4">
          <Icon className="size-8 text-muted-foreground" />
        </div>
      ) : null}
      <h3 className="text-balance font-medium text-2xl w-full max-w-xl mx-auto">
        {title}
      </h3>
      <div className="text-balance w-full max-w-xl mx-auto [&>p]:mb-0">
        {typeof description === "string" ? (
          <p>{description}</p>
        ) : (
          description
        )}
      </div>
      {action}
    </div>
  )
}
