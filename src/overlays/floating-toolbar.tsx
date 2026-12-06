"use client"

import * as React from "react"

import { cn } from "../utils"

/** Rectangle d'un bloc, dans le repère du conteneur positionné de la barre. */
export interface FloatingToolbarAnchor {
  top: number
  left: number
  width: number
  height: number
}

/**
 * Écart entre un bouton de la barre et le menu ou la fenêtre qu'il ouvre :
 * le menu se pose quelques pixels sous le contour de la barre au lieu de le
 * toucher (marge du segment et contour compris).
 */
export const FLOATING_TOOLBAR_MENU_OFFSET = 10

export interface FloatingToolbarProps {
  /** Bloc que la barre commande. */
  anchor: FloatingToolbarAnchor
  /** Écart entre la barre et le bloc, pour qu'elle ne se lise pas comme une partie du texte. */
  gap?: number
  className?: string
  children: React.ReactNode
}

/**
 * Barre d'outils détachée au-dessus du bloc sélectionné, à la manière de
 * Gutenberg, partagée par les éditeurs de texte riche (e-mail, documents).
 *
 * Elle se pose dans un conteneur `relative` qui enveloppe la surface de
 * rédaction : `anchor` est exprimé dans le repère de ce conteneur. Au-dessus du
 * bloc, sauf s'il n'y a pas la place : elle passe alors dessous plutôt que de
 * sortir de la surface. Elle ne déborde pas non plus à droite : sur un écran
 * étroit, elle se recale vers la gauche et ses outils passent à la ligne.
 *
 * Sa hauteur est mesurée, non supposée : une barre qui passe sur deux lignes
 * reste au-dessus du bloc.
 */
export function FloatingToolbar({ anchor, gap = 22, className, children }: FloatingToolbarProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState({ width: 0, height: 0, containerWidth: Infinity })

  React.useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return
    const next = {
      width: element.offsetWidth,
      height: element.offsetHeight,
      containerWidth: element.parentElement?.clientWidth || Infinity,
    }
    setSize((previous) =>
      previous.width === next.width && previous.height === next.height && previous.containerWidth === next.containerWidth
        ? previous
        : next
    )
  })

  const clearance = size.height + gap
  const top = anchor.top >= clearance ? anchor.top - clearance : anchor.top + anchor.height + 8
  const left = Math.max(0, Math.min(anchor.left, size.containerWidth - size.width))

  return (
    <div
      ref={ref}
      // Retenu : sans lui, cliquer une commande retire le focus de l'éditeur,
      // la sélection s'efface, et la barre disparaît avant que le clic
      // n'aboutisse.
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        "pointer-events-auto absolute z-10 w-max max-w-full rounded-lg border border-toolbar-border bg-card shadow-md",
        className
      )}
      style={{ top, left }}
    >
      {children}
    </div>
  )
}
