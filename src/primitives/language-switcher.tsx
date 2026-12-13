"use client"

import * as React from "react"

import { ChevronDown, Globe } from "../icons"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../overlays/dropdown-menu"
import { Button } from "./button"

export interface LanguageSwitcherProps {
  /** Les langues proposées, en codes BCP 47 (`fr`, `en`, `pt-BR`…), dans l'ordre du menu. */
  locales: readonly string[]
  /** La langue courante. */
  value: string
  /** Appelé avec la langue choisie ; jamais avec la langue courante. */
  onValueChange: (locale: string) => void
  /** Nom du sélecteur (« Langue », « Language »…), dans la langue de la page : nom accessible et titre du menu. */
  label: string
  /** Remplace le nom d'une langue ; par défaut chaque langue se nomme dans sa propre langue. */
  names?: Readonly<Record<string, string>>
  /** Côté où le menu s'aligne sur le bouton. */
  align?: "start" | "end"
  disabled?: boolean
  className?: string
}

/**
 * Le nom d'une langue dans cette langue même (« Français », « English »,
 * « Deutsch »), pour qu'une personne reconnaisse la sienne quelle que soit la
 * langue de la page. Sans `Intl.DisplayNames`, le code.
 */
export function languageEndonym(locale: string): string {
  try {
    const name = new Intl.DisplayNames([locale], { type: "language" }).of(locale)
    if (name && name !== locale) return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)
  } catch {
    // Code invalide ou moteur sans Intl.DisplayNames : on garde le code.
  }
  return locale.toUpperCase()
}

/** Le code court affiché sur le bouton : la langue sans sa région (`pt-BR` → `PT`). */
function shortCode(locale: string): string {
  return (locale.split("-")[0] ?? locale).toUpperCase()
}

/**
 * Sélecteur de langue discret : un bouton globe + code (« FR ») qui ouvre la
 * liste des langues, chacune nommée dans sa propre langue et portant son
 * `lang`. Purement visuel : il montre les langues reçues et dit laquelle la
 * personne choisit ; la détection, la sauvegarde et le changement de textes
 * appartiennent à l'application. Il tient pour deux comme pour trente langues.
 */
export function LanguageSwitcher({
  locales,
  value,
  onValueChange,
  label,
  names,
  align = "end",
  disabled,
  className,
}: LanguageSwitcherProps) {
  const nameOf = (locale: string) => names?.[locale] ?? languageEndonym(locale)
  const choose = (locale: string) => {
    if (locale !== value && locales.includes(locale)) onValueChange(locale)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-label={`${label} : ${nameOf(value)}`}
          data-slot="language-switcher"
          className={className}
        >
          <Globe aria-hidden className="size-4" />
          <span lang={value}>{shortCode(value)}</span>
          <ChevronDown aria-hidden className="size-4 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-44">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">{label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={value} onValueChange={choose}>
          {locales.map((locale) => (
            <DropdownMenuRadioItem key={locale} value={locale} lang={locale}>
              {nameOf(locale)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
