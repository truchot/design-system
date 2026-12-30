"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from "../utils"
import { focusRing } from "../tokens/focus"

/**
 * Interrupteur. Son rail prend le rayon des contrôles (`rounded-sm`, le palier
 * `--radius-1`) : une pilule au thème par défaut, un rectangle aux coins vifs
 * si le thème les veut vifs. Le curseur est concentrique au rail : le rayon
 * dessiné du rail moins l'écart de 0,075rem qui les sépare.
 */
function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-sm border border-transparent transition-all",
        "data-[state=checked]:bg-primary",
        "data-[state=unchecked]:bg-muted data-[state=unchecked]:border-border dark:data-[state=unchecked]:bg-input/80",
        focusRing,
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-card dark:data-[state=unchecked]:bg-foreground dark:data-[state=checked]:bg-primary-foreground pointer-events-none block size-4 [corner-shape:var(--corner-shape,round)] rounded-[max(0px,calc(min(var(--radius-1)*var(--corner-scale,1),0.575rem)_-_0.075rem))] ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
