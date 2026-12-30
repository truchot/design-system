"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon } from "../icons"

import { cn } from "../utils"
import { focusRing } from "../tokens/focus"
import { cva } from "class-variance-authority"

interface CheckboxProps extends React.ComponentProps<typeof CheckboxPrimitive.Root> {
  size?: "sm" | "md" | "lg";
}

const checkboxVariants = cva(
    cn(
      "peer border-border bg-input dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[calc(var(--radius-1)/2)] border transition-shadow disabled:cursor-not-allowed disabled:opacity-50",
      focusRing
    ),
    {
        variants: {
            size: {
                sm: "size-3.5",
                md: "size-4",
                lg: "size-5"
            }
        },
        defaultVariants: {
            size: "md"
        }
    }
)

function Checkbox({
  className,
  size = "md",
  ...props
}: CheckboxProps) {
  const iconSize = size === "sm" ? "size-3" : size === "lg" ? "size-4" : "size-3.5";

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        checkboxVariants({ size }),
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        <CheckIcon className={iconSize} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
