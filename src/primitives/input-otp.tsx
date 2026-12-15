"use client"

import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"
import { MinusIcon } from "../icons"

import { cn } from "../utils"

/** Taille des cases : `default` a la hauteur d'un `Input`, `lg` sert les codes saisis seuls (code reçu par e-mail). */
type InputOTPSize = "default" | "lg"

/** Les props d'`OTPInput` sans son `size` (largeur d'un `<input>`), en gardant l'union `render` / `children`. */
type OTPInputProps = React.ComponentProps<typeof OTPInput> extends infer P ? P extends unknown ? Omit<P, "size"> : never : never

const InputOTPSizeContext = React.createContext<InputOTPSize>("default")

/**
 * Les cases reprennent le champ de saisie (`Input`) : même bordure, même fond,
 * même rayon et même anneau de focus, posé sur la case active.
 */
const SLOT_SIZES: Record<InputOTPSize, string> = {
  default: "h-12.5 w-10 text-base",
  lg: "h-16 w-13 text-2xl font-medium",
}

function InputOTP({
  className,
  containerClassName,
  size = "default",
  ...props
}: OTPInputProps & {
  containerClassName?: string
  size?: InputOTPSize
}) {
  return (
    <InputOTPSizeContext.Provider value={size}>
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "flex items-center gap-2 has-disabled:opacity-50",
        containerClassName
      )}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
    </InputOTPSizeContext.Provider>
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}
  const size = React.useContext(InputOTPSizeContext)

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      data-size={size}
      className={cn(
        "relative flex items-center justify-center rounded-sm border border-border bg-input text-foreground tabular-nums transition-[color,box-shadow] dark:bg-input/30",
        "ring-offset-background data-[active=true]:z-10 data-[active=true]:ring-2 data-[active=true]:ring-ring data-[active=true]:ring-offset-2",
        "aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/40",
        SLOT_SIZES[size],
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className={cn("animate-caret-blink bg-foreground w-px duration-1000", size === "lg" ? "h-7" : "h-5")} />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" className="text-muted-foreground" {...props}>
      <MinusIcon />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
export type { InputOTPSize }
