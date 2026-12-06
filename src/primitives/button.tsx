import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../utils"
import { focusRing } from "../tokens/focus"

/**
 * Bouton pilule : ses extrémités sont des demi-cercles. Trois règles, voir
 * CLAUDE.md (« Boutons pilules ») :
 *
 * 1. Icône concentrique : une icône ronde (`ButtonCircleIcon`) se loge dans
 *    l'extrémité, avec le même écart en haut, en bas et sur le côté. Une
 *    marge négative la ramène de la marge du texte à cet écart.
 * 2. Extrémité optique : la courbe mange les coins, le côté texte paraît plus
 *    serré. On lui ajoute rayon × (1 − π/4), avec le vrai rayon (la moitié de
 *    la hauteur), jamais 999px.
 * 3. D'un côté, de l'autre ou d'aucun : les deux écarts sont posés sur
 *    `:first-child` et `:last-child`, pour que les règles tiennent quand
 *    l'icône change de côté ou disparaît.
 *
 * `--pill-h` (hauteur), `--pill-pi` (marge du texte) et `--pill-icon`
 * (diamètre de l'icône ronde) viennent de la taille.
 */
const PILL = cn(
  "h-(--pill-h) py-0 rounded-full",
  // 2. Marge du texte + compensation optique : (h / 2) × (1 − π/4).
  "[--pill-pad:calc(var(--pill-pi)+var(--pill-h)/2*(1-pi/4))] px-(--pill-pad) has-[>svg]:px-(--pill-pad)",
  // 1 et 3. Une icône ronde en bout : même écart que dessus et dessous, bordure comprise.
  "[--pill-border:0px] [--pill-icon-pull:calc((var(--pill-h)-var(--pill-icon))/2-var(--pill-pad)-var(--pill-border))]",
  "[&>[data-slot=button-circle-icon]:first-child]:ms-(--pill-icon-pull)",
  "[&>[data-slot=button-circle-icon]:last-child]:me-(--pill-icon-pull)",
)

/**
 * Le texte nu d'un bouton pilule passe dans un `span` : `:first-child` et
 * `:last-child` ignorent les nœuds texte, et une icône suivie ou précédée de
 * texte serait sinon à la fois premier et dernier enfant.
 */
function wrapText(children: React.ReactNode) {
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? <span>{child}</span> : child
  )
}

const buttonVariants = cva(
  cn(
    "cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-all ease-in-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:opacity-50 shrink-0 [&_svg]:shrink-0 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive active:scale-(--motion-scale-press)",
    focusRing
  ),
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "px-4 py-3.5 has-[>svg]:px-3 text-base rounded-md",
        xs: "gap-1 px-2.5 py-1.5 has-[>svg]:px-2 text-xs",
        sm: "gap-1.5 px-3 py-2 has-[>svg]:px-2.5 text-base",
        lg: "py-2.5 px-6 has-[>svg]:px-4 text-lg",
        icon: "size-9 [&_svg]:opacity-100",
      },
      shape: {
        default: "",
        pill: PILL,
      },
    },
    compoundVariants: [
      // Hauteur, marge du texte et diamètre d'une icône ronde, par taille.
      { shape: "pill", size: "xs", className: "[--pill-h:1.75rem] [--pill-pi:0.625rem] [--pill-icon:1.25rem]" },
      { shape: "pill", size: "sm", className: "[--pill-h:2.5rem] [--pill-pi:0.75rem] [--pill-icon:1.75rem]" },
      { shape: "pill", size: "default", className: "[--pill-h:3.25rem] [--pill-pi:1rem] [--pill-icon:2.25rem]" },
      { shape: "pill", size: "lg", className: "[--pill-h:3rem] [--pill-pi:1.5rem] [--pill-icon:2rem]" },
      { shape: "pill", variant: "outline", className: "[--pill-border:1px]" },
      { shape: "pill", size: "icon", className: "[--pill-h:2.25rem] [--pill-pad:0px] [--pill-icon:1.5rem]" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, shape, className }))}
      {...props}
    >
      {shape === "pill" && !asChild ? wrapText(children) : children}
    </Comp>
  )
}

/**
 * Icône dans un cercle, à mettre en premier ou en dernier enfant d'un bouton
 * `shape="pill"` : elle se loge, concentrique, dans l'extrémité ronde.
 */
function ButtonCircleIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="button-circle-icon"
      aria-hidden="true"
      className={cn(
        "inline-flex size-(--pill-icon) shrink-0 items-center justify-center rounded-full bg-current/15 [&_svg]:opacity-100",
        className
      )}
      {...props}
    />
  )
}

export { Button, ButtonCircleIcon, buttonVariants }
