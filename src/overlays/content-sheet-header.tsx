import { ReactNode } from "react"
import { cn } from "../utils"
import { SheetHeader } from "./sheet"

export interface ContentSheetHeaderProps {
  children: ReactNode
  className?: string
}

/**
 * ContentSheetHeader — Styled header for ContentSheet
 *
 * Displays children in a horizontal flex layout (icon + title pattern).
 * Pairs with ContentSheet and ContentSheetFooter.
 *
 * @example
 * ```tsx
 * <ContentSheetHeader>
 *   <ModuleIcon icon={Search} size="lg" />
 *   <h3 className="text-xl font-medium">Titre</h3>
 * </ContentSheetHeader>
 * ```
 */
export function ContentSheetHeader({
  children,
  className = "",
}: ContentSheetHeaderProps) {
  return (
    <SheetHeader
      className={cn(
        "flex flex-row items-center gap-2 bg-transparent",
        className
      )}
    >
      {children}
    </SheetHeader>
  )
}
