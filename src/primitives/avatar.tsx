"use client"

import * as React from "react"

import * as AvatarPrimitive from "@radix-ui/react-avatar"

import { cn } from "../utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

/**
 * Derive up-to-two initials from a display name.
 * "John Doe" → "JD" · "Jane" → "J" · "" → first char of `fallback`.
 */
export function getInitials(name?: string, fallback?: string): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return (fallback ?? "").charAt(0).toUpperCase()
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

type AvatarSize = "sm" | "md" | "lg" | "xl"
type AvatarShape = "circle" | "rounded"

/**
 * `overlap` : recouvrement dans un AvatarGroup. Deux initiales remplissent
 * presque le cercle (« WW » : 24 px sur 32 en `md`) et l'anneau blanc du voisin
 * mord 2 px de plus. Les 8 px d'origine coupaient les initiales de quasiment
 * toutes les paires (« AM » se lisait « AI »). Ces valeurs gardent lisibles,
 * mesuré en Rebond Grotesque sur les 676 paires de A à Z, plus de 99 % des
 * paires en `md`, `lg` et `xl`, et 91 % en `sm`.
 */
const sizeConfig: Record<AvatarSize, { box: string; text: string; overlap: string }> = {
  sm: { box: "size-6", text: "text-[10px]", overlap: "-space-x-px" },
  md: { box: "size-8", text: "text-xs", overlap: "-space-x-0.5" },
  lg: { box: "size-10", text: "text-sm", overlap: "-space-x-1" },
  xl: { box: "size-12", text: "text-base", overlap: "-space-x-1.5" },
}

/** Fond et encre de l'avatar : portés par la racine, que l'appelant peut remplacer par `className`. */
const toneClasses =
  "bg-white text-secondary-foreground font-medium"

const shapeClasses: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-lg",
}

export interface AvatarProps {
  /** Display name; initials are derived from it. */
  name?: string
  /** Used when `name` yields no initials (e.g. first char of an email). */
  fallback?: string
  /** Image source; when it loads it takes precedence over the initials. */
  src?: string
  alt?: string
  size?: AvatarSize
  /** `circle` (par défaut) ou `rounded`, un carré aux coins arrondis (barre latérale, menus). */
  shape?: AvatarShape
  /** Wraps the avatar in a tooltip when set (e.g. the full name). */
  tooltip?: React.ReactNode
  className?: string
}

/**
 * Avatar — l'image d'une personne, ou ses initiales tant qu'elle n'a pas
 * d'image ou que l'image ne charge pas. Seul composant d'avatar du design
 * system : `AvatarGroup` en empile plusieurs.
 */
function Avatar({
  name,
  fallback,
  src,
  alt,
  size = "md",
  shape = "circle",
  tooltip,
  className,
}: AvatarProps) {
  const cfg = sizeConfig[size]
  const avatar = (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative flex shrink-0 overflow-hidden border border-border",
        toneClasses,
        cfg.box,
        shapeClasses[shape],
        className
      )}
    >
      {src && (
        <AvatarPrimitive.Image
          data-slot="avatar-image"
          src={src}
          alt={alt ?? name ?? ""}
          className="aspect-square size-full object-cover"
        />
      )}
      <AvatarPrimitive.Fallback
        data-slot="avatar-fallback"
        className={cn("flex size-full items-center justify-center", cfg.text)}
      >
        {getInitials(name, fallback)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )

  if (tooltip == null) return avatar

  return (
    <Tooltip>
      <TooltipTrigger asChild>{avatar}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  )
}

export interface AvatarGroupProps {
  items: AvatarProps[]
  /** Max avatars shown before collapsing into a "+N". Default 5. */
  max?: number
  size?: AvatarSize
  /** Tooltip content for the overflow "+N" chip. */
  overflowTooltip?: (hidden: number) => React.ReactNode
  className?: string
}

function AvatarGroup({
  items,
  max = 5,
  size = "md",
  overflowTooltip,
  className,
}: AvatarGroupProps) {
  if (items.length === 0) return null

  const visible = items.slice(0, max)
  const hidden = items.length - visible.length
  const cfg = sizeConfig[size]

  const overflow =
    hidden > 0 ? (
      <span
        className={cn(
          "relative z-10 ring-white inline-flex items-center justify-center rounded-full border border-border ring-2",
          toneClasses,
          cfg.box,
          cfg.text
        )}
      >
        +{hidden}
      </span>
    ) : null

  return (
    <div className={cn("flex items-center", cfg.overlap, className)}>
      {visible.map((item, i) => (
        <Avatar
          key={`${item.name ?? item.fallback ?? ""}-${i}`}
          {...item}
          size={size}
          className={cn("ring-white ring-2", item.className)}
        />
      ))}
      {overflow &&
        (overflowTooltip ? (
          <Tooltip>
            <TooltipTrigger asChild>{overflow}</TooltipTrigger>
            <TooltipContent>{overflowTooltip(hidden)}</TooltipContent>
          </Tooltip>
        ) : (
          overflow
        ))}
    </div>
  )
}

export { Avatar, AvatarGroup }
