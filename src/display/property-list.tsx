"use client"

import type * as React from "react"

import { cn } from "../utils"
import { Label } from "../primitives/label"

/**
 * Liste de propriétés : une ligne par propriété, pictogramme et libellé à
 * gauche, valeur à droite. Les libellés partagent une colonne, les valeurs
 * commencent toutes au même endroit.
 *
 * La valeur est soit affichée (la carte d'identité de l'organisme), soit un
 * champ de saisie ou une liste déroulante (l'en-tête d'un e-mail) : passez
 * alors `htmlFor` (ou `labelId` pour un champ qui se nomme par
 * `aria-labelledby`), et le libellé se centre sur la hauteur du champ. Dans
 * un conteneur étroit (moins de 28rem), le champ passe sous son libellé.
 */
function PropertyList({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    // Le conteneur mesure la place disponible : trop étroite, un champ passe
    // sous son libellé au lieu de s'écraser à côté de lui.
    <div className={cn("@container/property-list", className)}>
      <dl
        data-slot="property-list"
        className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-6 gap-y-3 text-sm leading-6"
        {...props}
      />
    </div>
  )
}

interface PropertyRowProps {
  /** Pictogramme de `@truchot/design-system/icons`, à gauche du libellé. */
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  label: React.ReactNode
  /** Identifiant du champ à droite : le libellé devient son `<label>`. */
  htmlFor?: string
  /** Identifiant posé sur le libellé, pour un champ qui se nomme par `aria-labelledby`. */
  labelId?: string
  /** La valeur affichée, ou le champ qui la saisit. */
  children: React.ReactNode
  className?: string
}

function PropertyRow({ icon: Icon, label, htmlFor, labelId, children, className }: PropertyRowProps) {
  const isControl = htmlFor !== undefined || labelId !== undefined
  const content = (
    <>
      <Icon className="size-4 shrink-0" aria-hidden />
      {label}
    </>
  )

  return (
    <div data-slot="property-row" className="contents">
      <dt
        data-slot="property-label"
        data-control={isControl}
        className={cn(
          "flex items-center gap-2 whitespace-nowrap text-muted-foreground",
          // Face à un champ, le libellé occupe la hauteur de la ligne et se
          // centre sur le champ, quelle que soit sa taille.
          isControl
            ? "col-span-2 -mb-1.5 @md/property-list:col-span-1 @md/property-list:mb-0 @md/property-list:self-stretch"
            : "min-h-6"
        )}
      >
        {isControl ? (
          <Label
            htmlFor={htmlFor}
            id={labelId}
            className="flex items-center gap-2 text-sm leading-6 font-normal text-muted-foreground"
          >
            {content}
          </Label>
        ) : (
          content
        )}
      </dt>
      <dd data-slot="property-value" className={cn(
          "min-w-0 text-foreground",
          isControl && "col-span-2 @md/property-list:col-span-1",
          className
        )}>
        {children}
      </dd>
    </div>
  )
}

export { PropertyList, PropertyRow }
export type { PropertyRowProps }
