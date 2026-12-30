import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../utils"
import { focusRing } from "../tokens/focus"

/**
 * Les marges de tout bouton. Trois règles, voir CLAUDE.md (« Boutons ») :
 *
 * 1. Compensation optique du côté texte : l'arrondi mange les coins, le côté
 *    texte paraît plus serré. On ajoute à sa marge rayon × (1 − π/4), avec le
 *    palier de rayon du bouton, jamais 999px.
 * 2. Côté icône : une icône nue garde sa marge resserrée ; une icône ronde
 *    (`ButtonCircleIcon`) se loge en bout, concentrique : même écart en haut,
 *    en bas et sur le côté, bordure comprise.
 * 3. D'un côté, de l'autre ou d'aucun : les marges d'icône sont posées sur
 *    `:first-child` et `:last-child`, pour que les règles tiennent quand
 *    l'icône change de côté ou disparaît.
 *
 * Chaque taille déclare `--btn-h` (hauteur d'une ligne de texte), `--btn-r` (rayon), `--btn-pi`
 * (marge du texte), `--btn-pi-icon` (marge d'une icône nue) et `--btn-circle`
 * (diamètre de l'icône ronde).
 */
const EDGES = cn(
  // La hauteur vient du padding, calculé pour qu'une ligne de texte donne
  // `--btn-h` : un appelant qui fixe son propre `py-*`, ou un contenu sur deux
  // lignes, garde une hauteur à sa mesure, comme avant les tailles calculées.
  "[--btn-py:calc((var(--btn-h)-1lh)/2)] py-(--btn-py) [--btn-border:0px]",
  // 1. Marge du texte + compensation optique.
  "[--btn-pad:calc(var(--btn-pi)+var(--btn-r)*(1-pi/4))] px-(--btn-pad)",
  // 2. Une icône nue en bout : on la ramène à sa marge resserrée.
  "[--btn-icon-pull:calc(var(--btn-pi-icon)-var(--btn-pad))]",
  "[&>svg:first-child]:ms-(--btn-icon-pull) [&>svg:last-child]:me-(--btn-icon-pull)",
  // 2. Une icône ronde en bout : même écart que dessus et dessous.
  "[--btn-circle-pull:calc((var(--btn-h)-var(--btn-circle))/2-var(--btn-pad)-var(--btn-border))]",
  "[&>[data-slot=button-circle-icon]:first-child]:ms-(--btn-circle-pull)",
  "[&>[data-slot=button-circle-icon]:last-child]:me-(--btn-circle-pull)",
)

/**
 * Le texte nu d'un bouton passe dans un `span` : `:first-child` et
 * `:last-child` ignorent les nœuds texte, et une icône suivie ou précédée de
 * texte serait sinon à la fois premier et dernier enfant.
 */
function wrapText(children: React.ReactNode) {
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? <span>{child}</span> : child
  )
}

/** Avec `asChild`, le texte à envelopper est celui de l'élément enfant. */
function wrapChildText(children: React.ReactNode) {
  if (!React.isValidElement<{ children?: React.ReactNode }>(children)) return children
  return React.cloneElement(children, undefined, wrapText(children.props.children))
}

const buttonVariants = cva(
  cn(
    "cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-all ease-in-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:opacity-50 shrink-0 [&_svg]:shrink-0 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive active:scale-(--motion-scale-press)",
    EDGES,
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
          "border [--btn-border:1px] bg-background hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-surface-alt text-foreground hover:bg-muted-hover",
        ghost:
          "hover:bg-surface-alt hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "text-base [--btn-h:2.75rem] [--btn-r:var(--radius-sm)] [--btn-pi:1rem] [--btn-pi-icon:0.75rem] [--btn-circle:1.875rem]",
        xs: "gap-1 text-xs [--btn-h:1.75rem] [--btn-r:var(--radius-sm)] [--btn-pi:0.625rem] [--btn-pi-icon:0.5rem] [--btn-circle:1.25rem]",
        sm: "gap-1.5 text-base [--btn-h:2.5rem] [--btn-r:var(--radius-sm)] [--btn-pi:0.75rem] [--btn-pi-icon:0.625rem] [--btn-circle:1.75rem]",
        lg: "text-lg [--btn-h:3rem] [--btn-r:var(--radius-sm)] [--btn-pi:1.5rem] [--btn-pi-icon:1rem] [--btn-circle:2rem]",
        icon: "size-9 [--btn-h:2.25rem] [--btn-r:0px] [--btn-pi:0px] [--btn-pi-icon:0px] [--btn-circle:1.5rem] [&_svg]:opacity-100",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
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
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? wrapChildText(children) : wrapText(children)}
    </Comp>
  )
}

/**
 * Icône sur un fond, à mettre en premier ou en dernier enfant d'un bouton :
 * elle se loge, concentrique, dans son extrémité. Son rayon suit celui du
 * bouton : carrée sur un bouton aux coins vifs, ronde sur un bouton pilule.
 */
function ButtonCircleIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="button-circle-icon"
      aria-hidden="true"
      className={cn(
        // Une marge verticale négative : l'icône ronde, plus haute que la ligne
        // de texte, ne grandit pas le bouton.
        "inline-flex size-(--btn-circle) -my-[calc((var(--btn-circle)-1lh)/2)] shrink-0 items-center justify-center bg-current/15 [&_svg]:opacity-100",
        // Concentrique au bouton : le rayon dessiné du bouton (son palier agrandi par
        // le style du coin, au plus la moitié de sa hauteur) moins l'écart qui sépare
        // l'icône de son bord. Un bouton aux coins vifs donne une icône carrée, un
        // bouton pilule une icône ronde. Le rayon lit lui-même `--corner-scale` :
        // smooth-corners.cjs le laisse tel quel, d'où le `corner-shape` posé ici.
        "[corner-shape:var(--corner-shape,round)] rounded-[max(0px,calc(min(var(--btn-r)*var(--corner-scale,1),var(--btn-h)/2+var(--btn-border))_-_(var(--btn-h)_-_var(--btn-circle))/2_-_var(--btn-border)))]",
        className
      )}
      {...props}
    />
  )
}

export { Button, ButtonCircleIcon, buttonVariants }
