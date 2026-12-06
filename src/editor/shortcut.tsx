import * as React from "react"

import { cn } from "../utils"

/** Le poste de l'utilisateur est un Mac : ⌘ au lieu de Ctrl dans les raccourcis affichés. */
export function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)
}

const MAC_SYMBOLS: Record<string, string> = { Ctrl: "⌃", Alt: "⌥", Shift: "⇧", Mod: "⌘" }
const MAC_ORDER = ["Ctrl", "Alt", "Shift", "Mod"]
const PC_NAMES: Record<string, string> = { Mod: "Ctrl", Ctrl: "Ctrl", Shift: "Maj", Alt: "Alt" }
const PC_ORDER = ["Mod", "Ctrl", "Shift", "Alt"]
/** Touches nommées, en toutes lettres sur PC (clavier français), en symbole sur Mac. */
const PC_KEYS: Record<string, string> = { ENTER: "Entrée", BACKSPACE: "Retour arrière" }
const MAC_KEYS: Record<string, string> = { ENTER: "↩", BACKSPACE: "⌫" }

/**
 * Raccourci lisible, depuis la notation ProseMirror (`Mod-Shift-d`) : `⇧⌘D`
 * sur Mac, `Ctrl+Maj+D` ailleurs, avec les noms du clavier français.
 */
export function formatShortcut(shortcut: string, apple: boolean = isApplePlatform()): string {
  return shortcutKeys(shortcut, apple).join(shortcutSeparator(apple))
}

/** Touches du raccourci, dans l'ordre d'appui : `["Ctrl", "Maj", "D"]`, `["⇧", "⌘", "D"]`. */
export function shortcutKeys(shortcut: string, apple: boolean = isApplePlatform()): string[] {
  const parts = shortcut.split("-")
  const typed = (parts.pop() ?? "").toUpperCase()
  const key = (apple ? MAC_KEYS : PC_KEYS)[typed] ?? typed
  const order = apple ? MAC_ORDER : PC_ORDER
  const modifiers = [...parts].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const names = apple ? MAC_SYMBOLS : PC_NAMES
  return [...modifiers.map((modifier) => names[modifier] ?? modifier), key]
}

/** Séparateur des touches à la lecture : rien sur Mac, `+` ailleurs. */
export function shortcutSeparator(apple: boolean = isApplePlatform()): string {
  return apple ? "" : "+"
}

/**
 * Raccourci discret, en petites touches grisées : il se lit d'un coup d'œil
 * sans prendre le pas sur le libellé. Le séparateur `+` reste dans le texte,
 * masqué, pour les lecteurs d'écran.
 */
export function ShortcutKeys({ shortcut, className }: { shortcut: string; className?: string }) {
  const apple = isApplePlatform()
  const separator = shortcutSeparator(apple)
  const keys = shortcutKeys(shortcut, apple)
  return (
    <span data-slot="dropdown-menu-shortcut" className={cn("ml-auto inline-flex items-center gap-0.5 pl-6", className)}>
      {keys.map((key, index) => (
        <React.Fragment key={`${key}-${index}`}>
          {index > 0 && separator !== "" && <span className="sr-only">{separator}</span>}
          <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border border-border bg-muted/60 px-1 font-sans text-[10px] font-medium leading-none text-muted-foreground">
            {key}
          </kbd>
        </React.Fragment>
      ))}
    </span>
  )
}
