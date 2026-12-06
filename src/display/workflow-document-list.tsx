"use client"

import { type ReactNode, useRef, useState, useCallback } from "react"
import { type LucideIcon } from "../icons"
import { FileText, Loader2 } from "../icons"

import { cn } from "../utils"
import { Card } from "./card"
import { ModuleIcon } from "./module-icon"
import { GoogleFavicon } from "./google-favicon"
import { Tooltip, TooltipTrigger, TooltipContent } from "../primitives/tooltip"
import {
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemActions,
  ItemGroup,
} from "./item"

export interface WorkflowDocument {
  id: string
  /** Nom du document */
  title: string
  /** URL du domaine de l'intégration (ex: "https://qonto.com") — affiche le favicon HD */
  faviconUrl?: string
  /** Icône Lucide de fallback si pas de faviconUrl */
  icon?: LucideIcon
  /** URL du document — ouvre dans un nouvel onglet au clic sur la row */
  href?: string
  /** Callback au clic (fallback si pas de href) */
  onClick?: () => void
  /** ReactNode libre rendu dans la zone d'actions (boutons, badges, etc.) */
  actions?: ReactNode
  /** Nom accessible de la ligne cliquable, quand le titre seul est ambigu (ex: « Préparer le contrat de Camille Martin ») */
  ariaLabel?: string
  /** Ligne d'action indisponible : grisée, ni cliquable ni focalisable */
  disabled?: boolean
  /** Action en cours : un spinner remplace l'icône et la ligne n'est plus cliquable */
  loading?: boolean
}

export interface WorkflowDocumentListProps {
  /** Liste des documents générés pour ce step */
  documents: WorkflowDocument[]
  /** Icône du step dans le header du container */
  stepIcon?: LucideIcon
  /** Titre affiché dans le header du container */
  stepTitle?: string
  /** Classes CSS supplémentaires */
  className?: string
}

/** Titre tronqué avec tooltip conditionnel (affiché uniquement si le texte déborde) */
function TruncatedTitle({ title }: { title: string }) {
  const [open, setOpen] = useState(false)
  const titleRef = useRef<HTMLDivElement>(null)

  const handlePointerEnter = useCallback(() => {
    const el = titleRef.current
    if (el && el.scrollWidth > el.clientWidth) {
      setOpen(true)
    }
  }, [])

  const handlePointerLeave = useCallback(() => {
    setOpen(false)
  }, [])

  return (
    <Tooltip open={open}>
      <TooltipTrigger asChild>
        <ItemTitle
          ref={titleRef}
          className="text-xs font-normal w-auto block truncate"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        >
          {title}
        </ItemTitle>
      </TooltipTrigger>
      <TooltipContent>{title}</TooltipContent>
    </Tooltip>
  )
}

/** Ligne de document */
function DocumentRow({ doc }: { doc: WorkflowDocument }) {
  const FallbackIcon = doc.icon ?? FileText
  const isAction = !!(doc.href || doc.onClick)
  const isClickable = isAction && !doc.disabled && !doc.loading

  const handleClick = () => {
    if (doc.href) {
      window.open(doc.href, "_blank", "noopener,noreferrer")
    } else {
      doc.onClick?.()
    }
  }

  const handleKeyDown = isClickable
    ? (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          handleClick()
        }
      }
    : undefined

  return (
    <Item
      size="sm"
      className={cn(
        "!p-1",
        isClickable && "cursor-pointer hover:bg-black/5 rounded-sm",
        isAction && !isClickable && "opacity-50"
      )}
      onClick={isClickable ? handleClick : undefined}
      role={isAction ? "button" : undefined}
      aria-label={doc.ariaLabel}
      aria-disabled={isAction && !isClickable ? true : undefined}
      tabIndex={isAction ? (isClickable ? 0 : -1) : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
    >
      <ItemMedia variant="icon" className={doc.faviconUrl || doc.loading ? "bg-transparent" : undefined}>
        {doc.loading ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        ) : doc.faviconUrl ? (
          <GoogleFavicon
            url={doc.faviconUrl}
            size={64}
            className="size-5 rounded-sm"
            alt={doc.title}
          />
        ) : (
          <FallbackIcon className="size-4 text-muted-foreground" />
        )}
      </ItemMedia>
      <ItemContent className="overflow-hidden">
        <TruncatedTitle title={doc.title} />
      </ItemContent>
      {doc.actions && <ItemActions>{doc.actions}</ItemActions>}
    </Item>
  )
}

/**
 * WorkflowDocumentList — Container disabled-style listant les documents d'un step
 *
 * Chaque document peut :
 * - Afficher le favicon HD de son intégration (via GoogleFavicon)
 * - S'ouvrir dans un nouvel onglet (href)
 * - Afficher des actions libres via la prop `actions` (ReactNode)
 *
 * Composant standalone, utilisable seul ou dans un WorkflowPanel.
 */
export function WorkflowDocumentList({
  documents,
  stepIcon,
  stepTitle,
  className,
}: WorkflowDocumentListProps) {
  if (documents.length === 0) return null

  return (
    <Card
      className={cn(
        "bg-black/5 shadow-none gap-0 text-gray-900 rounded-sm border p-1",
        className
      )}
    >
      {(stepIcon || stepTitle) && (
        <div className="flex items-center gap-3 mb-2">
          {stepIcon && <ModuleIcon icon={stepIcon} disabled />}
          {stepTitle && (
            <span className="font-medium text-sm">{stepTitle}</span>
          )}
        </div>
      )}

      <ItemGroup className={cn((stepIcon || stepTitle) && "pl-11")}>
        {documents.map((doc) => (
          <DocumentRow key={doc.id} doc={doc} />
        ))}
      </ItemGroup>
    </Card>
  )
}
