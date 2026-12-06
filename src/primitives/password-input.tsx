"use client"

import * as React from "react"
import { Eye, EyeOff } from '../icons'

import { cn } from "../utils"
import { Input } from "./input"
import { Button } from "./button"

export interface PasswordInputProps extends React.ComponentProps<typeof Input> {
  /** Start with the value revealed. */
  defaultRevealed?: boolean
  /** Accessible label for the reveal toggle. */
  revealLabel?: string
}

/**
 * PasswordInput — an Input with a show/hide reveal toggle.
 *
 * Wraps the DS Input, owns the reveal state, and forwards ref + all input
 * props. Replaces the copy-pasted `type={show?'text':'password'}` + absolute
 * Eye/EyeOff button pattern.
 */
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      defaultRevealed = false,
      revealLabel = "Afficher / masquer",
      disabled,
      ...props
    },
    ref
  ) => {
    const [revealed, setRevealed] = React.useState(defaultRevealed)

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={revealed ? "text" : "password"}
          className={cn("pr-10", className)}
          disabled={disabled}
          {...props}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={revealLabel}
          aria-pressed={revealed}
          disabled={disabled}
          onClick={() => setRevealed((r) => !r)}
          className="text-muted-foreground absolute right-1 top-1/2 size-8 -translate-y-1/2"
        >
          {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </Button>
      </div>
    )
  }
)
PasswordInput.displayName = "PasswordInput"
