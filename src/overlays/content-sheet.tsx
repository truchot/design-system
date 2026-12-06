"use client"

import { ReactNode } from "react"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"

import { cn } from "../utils"
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "./sheet"

export interface ContentSheetProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  /** @deprecated Utiliser ContentSheetHeader pour afficher une icône */
  icon?: ReactNode
  /** @deprecated Utiliser ContentSheetFooter pour afficher un footer */
  footer?: ReactNode
  children: ReactNode
  className?: string
  side?: "top" | "right" | "bottom" | "left"
  modal?: boolean
  /**
   * Panneau ouvert depuis un autre panneau : il s'empile par-dessus, un peu
   * plus étroit (desktop) ou plus bas (mobile), pour laisser voir le panneau
   * d'origine dessous. On y revient en le fermant.
   */
  stacked?: boolean
}

/**
 * ContentSheet - Sheet générique avec layout standardisé
 *
 * Structure automatique :
 * - Header avec titre accessible (visuellement masqué)
 * - Contenu libre via children (utiliser SheetHeader, SheetBody, SheetFooter)
 * - Responsive : plein écran mobile, 2/3 desktop
 * - `stacked` : second panneau ouvert depuis le premier, empilé par-dessus
 *
 * @example
 * ```tsx
 * <ContentSheet isOpen={open} onOpenChange={setOpen} title="Détails">
 *   <SheetHeader>...</SheetHeader>
 *   <SheetBody>...</SheetBody>
 *   <SheetFooter>...</SheetFooter>
 * </ContentSheet>
 * ```
 */
export function ContentSheet({
  isOpen,
  onOpenChange,
  title = "Sheet",
  icon: _icon,
  footer: _footer,
  children,
  side = "right",
  className = "",
  modal = true,
  stacked = false,
}: ContentSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange} modal={modal}>
      <SheetContent
        className={cn(
          "bg-card text-card-foreground rounded-xl h-[calc(100vh-2rem)] inset-y-4 right-4 left-4 md:left-auto w-auto md:w-full sm:max-w-full md:max-w-2/3 2xl:max-w-[calc(50%-2rem)]",
          stacked &&
            "top-12 h-[calc(100vh-4rem)] md:top-4 md:h-[calc(100vh-2rem)] md:max-w-[calc(66.667%-3rem)] 2xl:max-w-[calc(50%-5rem)]",
          className
        )}
        side={side}
        data-stacked={stacked || undefined}
      >
        <VisuallyHidden>
          <SheetTitle>{title}</SheetTitle>
        </VisuallyHidden>
        {children}
      </SheetContent>
    </Sheet>
  )
}
