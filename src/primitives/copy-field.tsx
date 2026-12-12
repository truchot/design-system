"use client"

import * as React from "react"
import { Check, Copy } from '../icons'

import { cn } from "../utils"
import { Input } from "./input"
import { Button } from "./button"

export interface CopyFieldProps
  extends Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "readOnly" | "onChange"> {
  /** La valeur à recopier (lien, clé, identifiant…). Vide : le bouton est désactivé. */
  value: string
  /** Libellé du bouton. */
  copyLabel?: string
  /** Libellé du bouton une fois la valeur copiée. */
  copiedLabel?: string
  /** Appelé après une copie réussie. */
  onCopied?: (value: string) => void
}

/** Durée d'affichage de la coche « Copié ». */
const COPIED_MS = 2000

/**
 * CopyField — un champ en lecture seule et son bouton « Copier », placé dans
 * le champ comme l'œil de PasswordInput. Après la copie, le bouton montre une
 * coche pendant deux secondes. Le champ sélectionne tout au focus : si le
 * presse-papiers est indisponible, la valeur reste facile à copier à la main.
 */
export const CopyField = React.forwardRef<HTMLInputElement, CopyFieldProps>(
  (
    {
      className,
      value,
      copyLabel = "Copier",
      copiedLabel = "Copié",
      onCopied,
      onFocus,
      disabled,
      ...props
    },
    ref
  ) => {
    const [copied, setCopied] = React.useState(false)

    React.useEffect(() => {
      if (!copied) return
      const timer = setTimeout(() => setCopied(false), COPIED_MS)
      return () => clearTimeout(timer)
    }, [copied])

    const copy = async () => {
      try {
        await navigator.clipboard.writeText(value)
        setCopied(true)
        onCopied?.(value)
      } catch {
        /* presse-papiers indisponible : la valeur reste sélectionnable */
      }
    }

    return (
      <div className="relative">
        <Input
          ref={ref}
          readOnly
          value={value}
          disabled={disabled}
          className={cn("pr-10 font-mono", className)}
          onFocus={(event) => {
            event.currentTarget.select()
            onFocus?.(event)
          }}
          {...props}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={copied ? copiedLabel : copyLabel}
          aria-live="polite"
          disabled={disabled || !value}
          onClick={() => void copy()}
          className="text-muted-foreground absolute right-1 top-1/2 size-8 -translate-y-1/2"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </Button>
      </div>
    )
  }
)
CopyField.displayName = "CopyField"
