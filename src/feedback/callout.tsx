import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  AlertCircle,
  CheckCircle,
  Info,
  AlertTriangle,
  X,
  type LucideIcon,
} from '../icons'

import { cn } from "../utils"

/**
 * Callout — the single tokenized message/panel surface.
 *
 * Replaces the ad-hoc `bg-red-50 / bg-green-50 …` literal boxes and the former
 * `TipsBox` / `TipsList`. Domains map their own state to a semantic `tone`;
 * they never hardcode colors.
 *
 * - `appearance="subtle"` (default): hairline border + faint tint.
 * - `appearance="solid"`: filled tint, no border (guidance / tips panels).
 */
const calloutVariants = cva("relative flex w-full", {
  variants: {
    // Le texte du ton prend sa nuance `-strong`, la seule qui tienne 4,5:1 sur
    // la teinte du fond ; la couleur du ton elle-même reste aux icônes
    // (`toneMarker`). Même règle que StatusPill.
    tone: {
      info: "text-info-strong",
      success: "text-success-strong",
      warning: "text-warning-strong",
      danger: "text-destructive-strong",
      brand: "text-brand-strong",
      neutral: "text-foreground",
    },
    appearance: {
      subtle: "rounded-md border",
      solid: "rounded-lg border border-transparent",
    },
    size: {
      sm: "gap-2 px-3 py-2 text-xs",
      md: "gap-3 px-4 py-3 text-sm",
      lg: "gap-3 px-6 py-5 text-base",
    },
  },
  compoundVariants: [
    // subtle — hairline border + very faint tint
    { appearance: "subtle", tone: "info", class: "border-info/25 bg-info/8" },
    { appearance: "subtle", tone: "success", class: "border-success/25 bg-success/8" },
    { appearance: "subtle", tone: "warning", class: "border-warning/25 bg-warning/8" },
    { appearance: "subtle", tone: "danger", class: "border-destructive/25 bg-destructive/8" },
    { appearance: "subtle", tone: "brand", class: "border-brand/25 bg-brand/8" },
    { appearance: "subtle", tone: "neutral", class: "border-border bg-foreground/[0.03]" },
    // solid — light filled tint, no border
    { appearance: "solid", tone: "info", class: "bg-info/10" },
    { appearance: "solid", tone: "success", class: "bg-success/10" },
    { appearance: "solid", tone: "warning", class: "bg-warning/10" },
    { appearance: "solid", tone: "danger", class: "bg-destructive/10" },
    { appearance: "solid", tone: "brand", class: "bg-brand/10" },
    { appearance: "solid", tone: "neutral", class: "bg-foreground/[0.05]" },
  ],
  // `subtle` est le défaut réel : le composant le pose aussi en valeur par
  // défaut de sa prop, et c'est ce que rendent tous les appelants qui n'en
  // passent pas. Les deux doivent rester d'accord.
  defaultVariants: {
    tone: "neutral",
    appearance: "subtle",
    size: "md",
  },
})

const toneIcon: Record<NonNullable<CalloutProps["tone"]>, LucideIcon> = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  danger: AlertCircle,
  brand: Info,
  neutral: Info,
}

/** Couleur des icônes : le ton lui-même, un cran plus vif que le texte. */
const toneMarker: Record<NonNullable<CalloutProps["tone"]>, string> = {
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  brand: "text-brand",
  neutral: "text-foreground",
}

const iconSizeClass: Record<NonNullable<CalloutProps["size"]>, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
}

export interface CalloutProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof calloutVariants> {
  /** Heading rendered in the tone's `-strong` text color. */
  title?: React.ReactNode
  /** Override the default tone icon, or pass `false` to hide it. */
  icon?: LucideIcon | false
  /**
   * Convenience bullet list (e.g. validation errors, missing fields, tips).
   * An entry is a string, or a `title` + `detail` pair when it carries a
   * hierarchy (a benefit and its concrete proof).
   */
  items?: CalloutItem[]
  /** Replaces the disc bullet of every item (e.g. a filled check icon). */
  itemIcon?: React.ReactNode
  /** Rendered after the items, inside the callout (e.g. a closing note). */
  footer?: React.ReactNode
  /**
   * Classes of the title. Its `font-semibold` suits a message; a title that
   * only introduces a list may pass `font-normal`. tailwind-merge (`cn`) makes
   * what is passed here win.
   */
  titleClassName?: string
  /** Renders a dismiss button and fires this when clicked. */
  onDismiss?: () => void
}

export type CalloutItem = string | { title: string; detail?: string }

const Callout = React.forwardRef<HTMLDivElement, CalloutProps>(
  (
    {
      className,
      tone = "neutral",
      appearance = "subtle",
      size = "md",
      title,
      icon,
      items,
      itemIcon,
      footer,
      titleClassName,
      onDismiss,
      children,
      ...props
    },
    ref
  ) => {
    const resolvedTone = tone ?? "neutral"
    const resolvedSize = size ?? "md"
    const Icon = icon === false ? null : icon ?? toneIcon[resolvedTone]

    return (
      <div
        ref={ref}
        role={resolvedTone === "danger" ? "alert" : "status"}
        className={cn(calloutVariants({ tone, appearance, size }), className)}
        {...props}
      >
        {Icon && (
          <Icon
            className={cn("mt-0.5 shrink-0", toneMarker[resolvedTone], iconSizeClass[resolvedSize])}
            aria-hidden="true"
          />
        )}

        <div className="min-w-0 flex-1">
          {title && (
            <div className={cn("font-semibold", titleClassName)}>{title}</div>
          )}

          {children && (
            <div className={cn("text-foreground/80", title && "mt-1")}>
              {children}
            </div>
          )}

          {items && items.length > 0 && (
            <ul
              className={cn(
                // Avec une icône, la liste s'aère et l'icône garde la couleur
                // du ton : la couleur du texte passe alors sur chaque entrée.
                itemIcon ? "space-y-3" : "list-disc space-y-0.5 pl-4 text-foreground/80",
                (title || children) && (itemIcon ? "mt-3" : "mt-1")
              )}
            >
              {items.map((item, i) => {
                const entry = typeof item === "string" ? { title: item } : item
                return (
                  <li key={i} className={cn(itemIcon && "flex items-start gap-2")}>
                    {itemIcon && (
                      <span className={cn("mt-0.5 shrink-0", toneMarker[resolvedTone])} aria-hidden="true">
                        {itemIcon}
                      </span>
                    )}
                    <span className={cn(itemIcon && "text-foreground/80")}>
                      <span className={cn(entry.detail && "font-bold")}>{entry.title}</span>
                      {entry.detail && (
                        <>
                          <br />
                          {entry.detail}
                        </>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}

          {footer && (
            <div className={cn("text-foreground/80", (title || children || items?.length) && "mt-3")}>
              {footer}
            </div>
          )}
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fermer"
            className="-mr-1 -mt-1 shrink-0 rounded p-1 opacity-60 transition-opacity hover:opacity-100"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    )
  }
)
Callout.displayName = "Callout"

export { Callout, calloutVariants }
