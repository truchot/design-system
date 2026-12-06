import * as React from "react"
import { Input } from "./input"
import { cn } from "../utils"

export interface PrefixedInputProps extends React.ComponentProps<typeof Input> {
  /** Le préfixe affiché dans le champ, à gauche : une icône de 16 px, un favicon… */
  leading: React.ReactNode
  /** Classes du conteneur */
  wrapperClassName?: string
}

/**
 * PrefixedInput — Molécule : un Input précédé d'un préfixe (icône, logo),
 * placé dans le champ comme la loupe d'un champ de recherche.
 *
 * Le préfixe est décoratif (`aria-hidden`) : le sens du champ vient de son
 * libellé.
 *
 * @example
 * ```tsx
 * <PrefixedInput leading={<Video className="size-4" />} placeholder="https://…" />
 * ```
 */
export function PrefixedInput({ leading, className, wrapperClassName, ...props }: PrefixedInputProps) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <span
        aria-hidden="true"
        data-slot="input-prefix"
        className="pointer-events-none absolute left-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-muted-foreground [&>*]:size-4"
      >
        {leading}
      </span>
      <Input className={cn("pl-9", className)} {...props} />
    </div>
  )
}
