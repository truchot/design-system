"use client"

import * as React from "react"
import { cn } from "../utils"

interface RadioGroupProps {
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
  className?: string
  id?: string
  /** Le libellé du groupe, quand il est écrit ailleurs (la question posée). */
  "aria-labelledby"?: string
  "aria-label"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

interface RadioGroupItemProps {
  value: string
  id?: string
  children: React.ReactNode
  className?: string
}

const RadioGroupContext = React.createContext<{
  name?: string
  value?: string
  onValueChange?: (value: string) => void
}>({})

function RadioGroup({
  value,
  onValueChange,
  children,
  className,
  id,
  "aria-labelledby": ariaLabelledBy,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: RadioGroupProps) {
  // Le navigateur regroupe les boutons radio par `name` : un nom propre à
  // chaque groupe évite que deux groupes d'une même page n'en forment qu'un
  // (une seule réponse cochée à l'écran pour toute la page, un seul arrêt de
  // tabulation, flèches qui changent la réponse du groupe voisin).
  const name = React.useId()

  return (
    <RadioGroupContext.Provider value={{ name, value, onValueChange }}>
      <div
        id={id}
        className={cn("grid gap-2", className)}
        role="radiogroup"
        aria-labelledby={ariaLabelledBy}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid || undefined}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  )
}

function RadioGroupItem({ value, id, children, className }: RadioGroupItemProps) {
  const context = React.useContext(RadioGroupContext)
  const isChecked = context.value === value
  // Sans `id` fourni, la valeur seule servait d'identifiant : deux groupes
  // aux mêmes valeurs avaient des `id` en double, et le libellé du second
  // cochait le bouton du premier.
  const generatedId = React.useId()
  const inputId = id || generatedId

  const handleChange = () => {
    context.onValueChange?.(value)
  }

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <input
        type="radio"
        id={inputId}
        name={context.name}
        value={value}
        checked={isChecked}
        onChange={handleChange}
        className="size-4 shrink-0 accent-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <label
        htmlFor={inputId}
        className="flex-1 text-sm font-medium leading-none cursor-pointer"
      >
        {children}
      </label>
    </div>
  )
}

export { RadioGroup, RadioGroupItem }
