"use client"

import * as React from "react"

import { cn } from "../utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { ToggleGroup, ToggleGroupItem } from "./toggle-group"

/** Au-delà de ce nombre de langues, `display="auto"` passe des boutons à la liste. */
const MAX_SEGMENTS = 3

export interface LanguageSwitcherProps {
  /** Les langues proposées, en codes BCP 47 (`fr`, `en`, `pt-BR`…), dans l'ordre d'affichage. */
  locales: readonly string[]
  /** La langue courante. */
  value: string
  /** Appelé avec la langue choisie ; jamais avec la langue courante. */
  onValueChange: (locale: string) => void
  /** Nom accessible du sélecteur (« Langue », « Language »…), dans la langue de la page. */
  label: string
  /** `auto` : boutons jusqu'à trois langues, liste au-delà. */
  display?: "auto" | "segmented" | "select"
  /** Remplace le nom d'une langue ; par défaut chaque langue se nomme dans sa propre langue. */
  names?: Readonly<Record<string, string>>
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

/**
 * Sélecteur de langue, purement visuel : il montre les langues reçues et la
 * langue courante, et dit laquelle la personne choisit. Il ne détecte rien et
 * ne garde rien : la détection, la sauvegarde et le changement de textes
 * appartiennent à l'application. Chaque option porte son `lang`.
 */
export function LanguageSwitcher({
  locales,
  value,
  onValueChange,
  label,
  display = "auto",
  names,
  disabled,
  className,
}: LanguageSwitcherProps) {
  const nameOf = (locale: string) => names?.[locale] ?? languageEndonym(locale)
  const choose = (locale: string) => {
    if (locale && locale !== value && locales.includes(locale)) onValueChange(locale)
  }
  const segmented = display === "segmented" || (display === "auto" && locales.length <= MAX_SEGMENTS)

  if (segmented) {
    return (
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={value}
        onValueChange={choose}
        role="radiogroup"
        aria-label={label}
        disabled={disabled}
        data-slot="language-switcher"
        className={className}
      >
        {locales.map((locale) => (
          <ToggleGroupItem
            key={locale}
            value={locale}
            lang={locale}
            className="px-3 text-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            {nameOf(locale)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    )
  }

  return (
    <Select value={value} onValueChange={choose} disabled={disabled}>
      <SelectTrigger size="sm" aria-label={label} data-slot="language-switcher" className={cn(className)}>
        <SelectValue>
          <span lang={value}>{nameOf(value)}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {locales.map((locale) => (
          <SelectItem key={locale} value={locale} lang={locale}>
            {nameOf(locale)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
