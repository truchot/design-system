"use client"

import * as React from "react"
import { Check, Loader2, Trash2, type LucideIcon } from '../icons'

import { Button } from "../primitives/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog"

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  /** Controlled busy state (disables buttons + shows a spinner). */
  loading?: boolean
  /** Confirm-button icon; defaults to Trash2 (destructive) or Check. */
  confirmIcon?: LucideIcon
  onConfirm: () => void | Promise<void>
  /** Extra body content between the description and the footer. */
  children?: React.ReactNode
}

/**
 * ConfirmDialog — a packaged confirm/confirm-destructive dialog.
 *
 * Controlled by the parent (open / loading / closing). Applies the design-system modal
 * convention: cancel = `link`/`sm`, primary carries an opacity-50 action icon.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Annuler",
  destructive = false,
  loading = false,
  confirmIcon,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const Icon = confirmIcon ?? (destructive ? Trash2 : Check)
  const label = confirmLabel ?? (destructive ? "Supprimer" : "Confirmer")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        {children}

        <DialogFooter>
          <Button
            variant="link"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={() => onConfirm()}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Icon className="size-4 opacity-50" />
            )}
            {label}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
