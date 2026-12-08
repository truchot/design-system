import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../utils"
import { focusRing } from "../../tokens/focus"

/**
 * Tableau en lignes-cartes : un en-tête et des lignes posées en cartes, qui
 * partagent la même grille de colonnes.
 *
 * - `DataTableRows` porte la grille (`columns`, une valeur de
 *   `grid-template-columns`) et l'espacement entre les lignes.
 * - `DataTableRowsHeader` : l'en-tête, aligné sur la même grille.
 * - `DataTableRow` : une ligne. `interactive` pour une ligne cliquable (avec
 *   `asChild`, un lien), `selected`, `disabled`, et `size` pour la densité.
 * - `DataTableRowCell` : une cellule, qui peut rétrécir (`min-w-0`) pour que le
 *   texte long se coupe ou passe à la ligne au lieu de déborder.
 *
 * Les lignes ne savent rien des données : on les remplit avec les atomes et
 * molécules du design system (Avatar, StatusPill, Checkbox, menus…). La
 * logique (tri, sélection, pagination) reste dans `DataTableCore`.
 */

type DataTableRowsProps = React.ComponentProps<"div"> & {
  /** Colonnes de la grille, au format `grid-template-columns`. */
  columns: string
}

function DataTableRows({ columns, className, style, ...props }: DataTableRowsProps) {
  return (
    <div
      role="table"
      data-slot="data-table-rows"
      className={cn("flex flex-col gap-3", className)}
      style={{ "--data-table-columns": columns, ...style } as React.CSSProperties}
      {...props}
    />
  )
}

const gridClassName = "grid grid-cols-(--data-table-columns) items-center gap-4"

function DataTableRowsHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="row"
      data-slot="data-table-rows-header"
      className={cn(
        gridClassName,
        "px-4 py-2 text-sm font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

const dataTableRowVariants = cva(
  [
    gridClassName,
    "rounded-sm border border-border bg-card text-card-foreground transition-colors",
  ],
  {
    variants: {
      size: {
        default: "p-4",
        compact: "px-4 py-2.5",
      },
      interactive: {
        true: "cursor-pointer hover:bg-surface-alt",
        false: "",
      },
      selected: {
        true: "border-foreground/40 bg-surface-alt",
        false: "",
      },
      disabled: {
        true: "pointer-events-none opacity-50",
        false: "",
      },
    },
    defaultVariants: {
      size: "default",
      interactive: false,
      selected: false,
      disabled: false,
    },
  }
)

type DataTableRowProps = React.ComponentProps<"div"> &
  VariantProps<typeof dataTableRowVariants> & {
    /** Rendre l'élément enfant (un lien, un bouton) à la place du `div`. */
    asChild?: boolean
  }

function DataTableRow({
  className,
  size,
  interactive,
  selected,
  disabled,
  asChild = false,
  ...props
}: DataTableRowProps) {
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      role="row"
      data-slot="data-table-row"
      aria-selected={selected || undefined}
      aria-disabled={disabled || undefined}
      data-state={selected ? "selected" : undefined}
      className={cn(
        dataTableRowVariants({ size, interactive, selected, disabled }),
        interactive && focusRing,
        className
      )}
      {...props}
    />
  )
}

function DataTableRowCell({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="cell"
      data-slot="data-table-row-cell"
      className={cn("min-w-0", className)}
      {...props}
    />
  )
}

export {
  DataTableRows,
  DataTableRowsHeader,
  DataTableRow,
  DataTableRowCell,
  dataTableRowVariants,
}
export type { DataTableRowsProps, DataTableRowProps }
