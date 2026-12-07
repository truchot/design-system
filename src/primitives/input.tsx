import * as React from "react"

import { cn } from "../utils"
import { focusRing } from "../tokens/focus"

export const inputClassName = cn(
  "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border flex w-full min-w-0 rounded-sm border-border bg-input text-foreground px-4 py-3 text-base transition-[color,box-shadow] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  focusRing,
  "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"
);

/**
 * Champ de saisie : un seul composant, contrôlé ou non, comme un `<input>` React.
 * - Contrôlé : `value` + `onChange` (avec React Hook Form, `value={field.value ?? ''}`).
 * - Non contrôlé : `defaultValue`, et la valeur se lit par `ref` ou au submit.
 * Ne pas passer de l'un à l'autre en cours de vie : `value` ne doit jamais devenir `undefined`.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputClassName,
        className
      )}
      {...props}
    />
  )
}

export { Input }
