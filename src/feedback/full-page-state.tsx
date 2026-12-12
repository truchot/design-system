import * as React from "react"
import { cn } from "../utils"
import { EmptyState, type EmptyStateProps } from "./empty-state"

export interface FullPageStateProps extends Omit<EmptyStateProps, "className"> {
  /** Titre de l'en-tête bordée. Omis, la page n'a pas d'en-tête. */
  header?: React.ReactNode
  /** Classes du conteneur pleine page — `min-h-screen` pour une page publique. */
  className?: string
  /** Fond décoratif posé en absolu sur toute la hauteur, derrière le disque (le motif de la marque). */
  background?: React.ReactNode
  /**
   * Hauteur du disque blanc (`81vh`, `640px`…) : `base` sur mobile, `lg` à
   * partir du grand écran (sinon `base`). Omise, le disque suit la page (80 %).
   * Plus haut que la page n'est large, il déborde sur les côtés : la page le détoure.
   */
  discHeight?: { base: string; lg?: string }
}

/**
 * FullPageState — Organisme : l'habillage pleine page d'un `EmptyState`.
 *
 * Reprend la composition déjà employée par les états vides et les messages
 * d'erreur de l'application, en trois couches :
 * - un fond décoratif (`background`, celui de la marque) en absolu sur toute la hauteur
 * - un disque blanc centré qui détoure la grille derrière le contenu
 * - l'`EmptyState` (illustration + titre + description + action) au-dessus
 *
 * Le disque prend la couleur des cartes (--card), dans les deux modes.
 *
 * @example Page publique
 * ```tsx
 * <FullPageState
 *   className="min-h-screen"
 *   illustration={<Illustration />}
 *   title="Inscription confirmée"
 *   description="Vous recevrez désormais la newsletter d'Acme."
 * />
 * ```
 */
const DEFAULT_DISC = "aspect-square w-full max-w-[80%] h-auto lg:w-auto lg:max-w-none lg:h-full lg:max-h-[80%]"
const SIZED_DISC = "aspect-square w-auto max-w-none h-(--full-page-state-disc-h) lg:h-(--full-page-state-disc-h-lg)"

export function FullPageState({ header, className, background, action, discHeight, ...state }: FullPageStateProps) {
  // Le bouton est davantage détaché du texte que les autres intervalles : 32 px,
  // au lieu des 16 px du `gap-4` uniforme d'`EmptyState`.
  const detachedAction = action ? <div className="mt-4">{action}</div> : undefined;
  const discStyle = discHeight
    ? ({
        "--full-page-state-disc-h": discHeight.base,
        "--full-page-state-disc-h-lg": discHeight.lg ?? discHeight.base,
      } as React.CSSProperties)
    : undefined;

  return (
    <div data-slot="full-page-state" className={cn("@container/main flex flex-1 flex-col gap-0 relative text-foreground", className)}>
      {background && <div className="z-0 absolute bottom-0 w-full h-full">{background}</div>}

      {header && (
        <header className="relative z-10 bg-background flex items-center justify-between border-b px-4 lg:px-6">
          <h1 className="text-2xl font-medium py-4 lg:py-6 flex items-center">{header}</h1>
        </header>
      )}

      <main className={cn("relative flex-1 h-full flex flex-col items-center justify-center gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6", discHeight && "overflow-hidden")}>
        <span
          aria-hidden="true"
          data-slot="full-page-state-disc"
          className={cn("z-0 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card rounded-full", discHeight ? SIZED_DISC : DEFAULT_DISC)}
          style={discStyle}
        />

        <div className="relative z-1">
          <EmptyState {...state} action={detachedAction} />
        </div>
      </main>
    </div>
  )
}
