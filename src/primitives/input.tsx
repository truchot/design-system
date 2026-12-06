import * as React from "react"

import { cn } from "../utils"
import { focusRing } from "../tokens/focus"

export const inputClassName = cn(
  "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border flex w-full min-w-0 rounded-sm border-border bg-input text-foreground px-4 py-3 text-base transition-[color,box-shadow] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  focusRing,
  "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"
);

/**
 * @deprecated Use ControlledInput or UncontrolledInput instead to avoid React warnings
 *
 * Generic Input component - Can be controlled or uncontrolled.
 *
 * For new code, prefer:
 * - ControlledInput: When you need to control the value with React state
 * - UncontrolledInput: When you want to use defaultValue and refs
 *
 * This component is kept for backward compatibility.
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
