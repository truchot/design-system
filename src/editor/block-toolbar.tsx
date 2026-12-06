"use client"

import * as React from "react"
import { ChevronDown, ChevronUp, MoreVertical } from "../icons"

import { cn } from "../utils"
import { Button } from "../primitives/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../overlays/dropdown-menu"
import { FLOATING_TOOLBAR_MENU_OFFSET } from "../overlays/floating-toolbar"
import { formatShortcut, ShortcutKeys } from "./shortcut"

/**
 * Barre d'outils d'un bloc, à la manière de l'éditeur de blocs de WordPress :
 * des segments séparés par un filet pleine hauteur, des icônes franches, une
 * bulle qui nomme chaque outil avec son raccourci.
 *
 * Elle tient sur une ligne : trop large pour l'écran, elle défile de gauche à
 * droite, avec un fondu (`scroll-fade-x`) du côté où il reste des outils.
 *
 * Elle se pose dans `FloatingToolbar`. Les briques ci-dessous ne savent rien
 * de l'éditeur : `editor-block-controls` les relie à Tiptap.
 */
export function BlockToolbar({
  label,
  className,
  children,
}: {
  /** Nom accessible : « Mise en forme du modèle ». */
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={cn(
        // Une seule ligne, toujours : sur un écran étroit, la barre défile
        // horizontalement, sans barre de défilement visible, et s'estompe du
        // côté où il reste des outils.
        "flex flex-nowrap items-stretch scroll-fade-x scroll-fade-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:shrink-0",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Segment de la barre : un groupe d'outils qui vont ensemble, nommé pour les lecteurs d'écran. */
export function BlockToolbarGroup({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex items-center gap-0.5 border-toolbar-border p-1 [&:not(:first-child)]:border-l", className)}
    >
      {children}
    </div>
  )
}

export interface BlockToolbarButtonProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Nom de l'outil, lu et affiché dans la bulle. */
  label: string
  /** Raccourci, en notation ProseMirror (`Mod-b`). */
  shortcut?: string
  icon: React.ComponentType<{ className?: string }>
  /** Outil à bascule (gras, italique) : enfoncé quand la marque est active. */
  pressed?: boolean
  /** Texte à côté de l'icône, pour un outil qu'une icône seule ne dit pas assez. */
  text?: string
  /** Chevron après l'icône : l'outil ouvre un menu. */
  menu?: boolean
}

const TOOL_CLASSES =
  "h-8 min-w-8 gap-1 rounded-md px-1.5 text-sm font-normal text-foreground [&_svg]:opacity-100 hover:bg-muted hover:text-foreground"
const PRESSED_CLASSES = "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"

/**
 * Outil de la barre. Il transmet ses propriétés au bouton, pour servir de
 * déclencheur à un menu (`DropdownMenuTrigger asChild`).
 */
export const BlockToolbarButton = React.forwardRef<HTMLButtonElement, BlockToolbarButtonProps>(
  function BlockToolbarButton({ label, shortcut, icon: Icon, pressed, text, menu, className, ...props }, ref) {
    const button = (
      <Button
        ref={ref}
        type="button"
        variant="ghost"
        size="xs"
        aria-label={text === undefined ? label : undefined}
        aria-pressed={pressed}
        className={cn(TOOL_CLASSES, pressed && PRESSED_CLASSES, className)}
        {...props}
      >
        <Icon className="size-[18px]" />
        {text}
        {menu && <ChevronDown className="size-3 text-muted-foreground" />}
      </Button>
    )
    return (
      <Tooltip>
        {/* Un bouton désactivé ne reçoit pas le survol : la bulle se pose
            alors sur une enveloppe, pour dire quand même ce que fait l'outil. */}
        <TooltipTrigger asChild>{props.disabled ? <span className="inline-flex">{button}</span> : button}</TooltipTrigger>
        <TooltipContent side="top" sideOffset={6} className="flex items-center gap-2">
          {label}
          {shortcut !== undefined && <span className="opacity-60">{formatShortcut(shortcut)}</span>}
        </TooltipContent>
      </Tooltip>
    )
  }
)

export interface BlockMoverProps {
  canMoveUp: boolean
  canMoveDown: boolean
  onMoveUp: () => void
  onMoveDown: () => void
  upShortcut?: string
  downShortcut?: string
}

/** Flèches empilées qui montent et descendent le bloc, grisées quand il est au bout. */
export function BlockMover({ canMoveUp, canMoveDown, onMoveUp, onMoveDown, upShortcut, downShortcut }: BlockMoverProps) {
  const arrow = "h-4 min-w-6 rounded-sm px-1 [&_svg]:size-3.5"
  return (
    <div className="flex flex-col justify-center">
      <BlockToolbarButton label="Monter le bloc" shortcut={upShortcut} icon={ChevronUp} className={arrow} disabled={!canMoveUp} onClick={onMoveUp} />
      <BlockToolbarButton label="Descendre le bloc" shortcut={downShortcut} icon={ChevronDown} className={arrow} disabled={!canMoveDown} onClick={onMoveDown} />
    </div>
  )
}

export interface BlockMenuAction {
  label: string
  shortcut?: string
  onSelect: () => void
  disabled?: boolean
  destructive?: boolean
  /** Filet avant l'entrée, pour séparer les familles d'actions. */
  separated?: boolean
}

/**
 * À la fermeture d'un menu, le focus reste là où l'action l'a mis — dans
 * l'éditeur — au lieu de revenir au bouton qui l'a ouvert.
 */
function keepEditorFocus(event: Event): void {
  event.preventDefault()
}

/** Entrée de menu : libellé, puis raccourci calé à droite. */
function MenuEntry({ label, shortcut }: { label: string; shortcut?: string }) {
  return (
    <>
      <span data-slot="menu-label">{label}</span>
      {shortcut !== undefined && <ShortcutKeys shortcut={shortcut} />}
    </>
  )
}

/** Menu ⋮ des options du bloc : copier, couper, dupliquer, insérer, supprimer. */
export function BlockActionsMenu({ label = "Options du bloc", actions }: { label?: string; actions: BlockMenuAction[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <BlockToolbarButton label={label} icon={MoreVertical} />
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={FLOATING_TOOLBAR_MENU_OFFSET} align="end" className="min-w-56 border-toolbar-border" onCloseAutoFocus={keepEditorFocus}>
        {actions.map((action) => (
          <React.Fragment key={action.label}>
            {action.separated && <DropdownMenuSeparator />}
            <DropdownMenuItem
              variant={action.destructive ? "destructive" : "default"}
              disabled={action.disabled}
              onSelect={action.onSelect}
            >
              <MenuEntry label={action.label} shortcut={action.shortcut} />
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export interface BlockMenuChoice {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  /** Raccourci affiché à droite du choix, en notation ProseMirror (`Mod-Enter`). */
  shortcut?: string
}

/** Type du bloc : l'icône du type actif, et le menu des types vers lesquels le convertir. */
export function BlockTypeMenu({
  choices,
  active,
  onSelect,
  disabled,
}: {
  choices: readonly BlockMenuChoice[]
  active: BlockMenuChoice
  onSelect: (id: string) => void
  disabled?: boolean
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <BlockToolbarButton label={`Type de bloc : ${active.label}`} icon={active.icon} disabled={disabled} />
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={FLOATING_TOOLBAR_MENU_OFFSET} align="start" className="min-w-44 border-toolbar-border" onCloseAutoFocus={keepEditorFocus}>
        {choices.map(({ id, label, icon: Icon, shortcut }) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => onSelect(id)}
            className={cn(id === active.id && "bg-accent/60 font-medium")}
          >
            <Icon className="size-4" />
            <span data-slot="menu-label">{label}</span>
            {shortcut !== undefined && <ShortcutKeys shortcut={shortcut} />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export interface BlockFormatToggle {
  label: string
  shortcut?: string
  checked: boolean
  onToggle: () => void
}

/** Chevron « plus de mise en forme » : les marques moins courantes, cochées quand actives. */
export function MoreFormattingMenu({ toggles }: { toggles: BlockFormatToggle[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <BlockToolbarButton label="Plus de mise en forme" icon={ChevronDown} className="min-w-6 px-1" />
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={FLOATING_TOOLBAR_MENU_OFFSET} align="start" className="min-w-48 border-toolbar-border" onCloseAutoFocus={keepEditorFocus}>
        {toggles.map((toggle) => (
          <DropdownMenuCheckboxItem key={toggle.label} checked={toggle.checked} onCheckedChange={toggle.onToggle}>
            <MenuEntry label={toggle.label} shortcut={toggle.shortcut} />
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
