import * as React from "react"
import { ChevronRight } from "../icons"

import { cn } from "../utils"

export interface SourceLinkItem {
  /** Le nom de la page publique (« Annuaire des entreprises », « Pappers »…). */
  name: string
  href: string
}

/**
 * Lien vers une page publique d'où vient une information (Annuaire des
 * entreprises, Pappers, registre public des OF…) : une petite pastille grise
 * qui s'ouvre dans un nouvel onglet.
 */
function SourceLink({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"a">, "target" | "rel">) {
  return (
    <a
      data-slot="source-link"
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-muted px-2 py-1.5 text-xs leading-none font-medium text-foreground transition-[background-color,scale] ease-in-out hover:bg-muted-hover active:scale-(--motion-scale-press) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      {children}
      {/* Le dessin du chevron laisse ~3 px de vide à droite dans sa boîte :
          la marge négative le compense, pour que le vide à droite du
          chevron égale celui à gauche du libellé. */}
      <ChevronRight className="-mr-0.75 size-3 opacity-50" aria-hidden />
    </a>
  )
}

/** Les sources d'une carte, côte à côte, qui passent à la ligne au besoin. */
function SourceLinks({ sources, className }: { sources: SourceLinkItem[]; className?: string }) {
  return (
    <span data-slot="source-links" className={cn("flex flex-wrap gap-2", className)}>
      {sources.map((source) => (
        <SourceLink key={source.name} href={source.href}>
          {source.name}
        </SourceLink>
      ))}
    </span>
  )
}

export { SourceLink, SourceLinks }
