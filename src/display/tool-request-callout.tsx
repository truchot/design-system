import * as React from "react"

import { cn } from "../utils"
import { Button } from "../primitives/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "./item"

interface ToolRequestCalloutProps {
  /** Opens the request for a tool that is not offered yet. */
  onRequest: () => void
  title?: React.ReactNode
  description?: React.ReactNode
  actionLabel?: string
  className?: string
}

/**
 * Encart placé sous une liste d'outils (signature, émargement…) : invite à
 * demander l'intégration d'un outil absent. Sur mobile, le bouton passe à la
 * ligne sous le texte ; à partir de `sm`, il reste à droite.
 */
function ToolRequestCallout({
  onRequest,
  title = "Votre outil n'est pas dans la liste ?",
  description = "Faites-nous savoir quel outil vous utilisez, nous étudierons la possibilité de l'intégrer.",
  actionLabel = "Faire une demande",
  className,
}: ToolRequestCalloutProps) {
  return (
    <Item
      variant="background"
      data-slot="tool-request-callout"
      className={cn("flex-col items-stretch sm:flex-row sm:items-center", className)}
    >
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm" onClick={onRequest} className="shrink-0">
          {actionLabel}
        </Button>
      </ItemActions>
    </Item>
  )
}

export { ToolRequestCallout, type ToolRequestCalloutProps }
