import * as React from "react"

import { cn } from "../utils"
import { focusRing } from "../tokens/focus"

export const textareaClassNames = cn(
  "flex w-full rounded-sm border resize-none border-border bg-input px-4 py-3 text-base transition-[color,box-shadow] placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30",
  "disabled:cursor-not-allowed disabled:opacity-50",
  focusRing,
  "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
);

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          textareaClassNames,
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
