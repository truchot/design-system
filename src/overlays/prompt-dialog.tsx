"use client"

import * as React from "react"
import { Check, Loader2 } from '../icons'

import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Label } from "../primitives/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog"

export interface PromptDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  label?: React.ReactNode
  placeholder?: string
  initialValue?: string
  confirmLabel?: string
  cancelLabel?: string
  /** Return an error string to block submission, or null when valid. */
  validate?: (value: string) => string | null
  onConfirm: (value: string) => void | Promise<void>
}

/**
 * PromptDialog — a single-text-input dialog.
 *
 * Focus + selects the input on open, submits on Enter, validates before
 * confirming, and closes on a successful confirm. Applies the design-system modal
 * convention (cancel = `link`/`sm`, primary carries an opacity-50 icon).
 */
export function PromptDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  placeholder,
  initialValue = "",
  confirmLabel = "Enregistrer",
  cancelLabel = "Annuler",
  validate,
  onConfirm,
}: PromptDialogProps) {
  const [draft, setDraft] = React.useState(initialValue)
  const [error, setError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const inputId = React.useId()

  React.useEffect(() => {
    if (!open) return
    setDraft(initialValue)
    setError(null)
    const t = setTimeout(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    }, 0)
    return () => clearTimeout(t)
  }, [open, initialValue])

  const handleConfirm = async () => {
    const value = draft.trim()
    const validationError = validate ? validate(value) : null
    if (validationError) {
      setError(validationError)
      return
    }
    try {
      setSubmitting(true)
      await onConfirm(value)
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="space-y-1.5">
          {label && <Label htmlFor={inputId}>{label}</Label>}
          <Input
            id={inputId}
            ref={inputRef}
            value={draft}
            placeholder={placeholder}
            onChange={(e) => {
              setDraft(e.target.value)
              if (error) setError(null)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleConfirm()
              }
            }}
            aria-invalid={!!error}
          />
          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            variant="link"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} disabled={submitting || !draft.trim()}>
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4 opacity-50" />
            )}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
