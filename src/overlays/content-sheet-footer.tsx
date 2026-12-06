"use client"

import { ReactNode } from "react"
import { cn } from "../utils"
import { SheetFooter } from "./sheet"

export interface ContentSheetFooterProps {
  children: ReactNode
  className?: string
}

/**
 * ContentSheetFooter — Sticky footer for ContentSheet
 *
 * Renders a footer with top border separator.
 * Pairs with ContentSheet and ContentSheetHeader.
 *
 * @example
 * ```tsx
 * <ContentSheetFooter>
 *   <div className="flex justify-end gap-3">
 *     <Button variant="ghost">Annuler</Button>
 *     <Button>Enregistrer</Button>
 *   </div>
 * </ContentSheetFooter>
 * ```
 */
export function ContentSheetFooter({
  children,
  className = "",
}: ContentSheetFooterProps) {
  return (
    <SheetFooter className={cn("bg-transparent border-t", className)}>
      {children}
    </SheetFooter>
  )
}
