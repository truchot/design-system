import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../utils"

const typographyVariants = cva(
  "font-sans leading-tight",
  {
    variants: {
      variant: {
        h1: "font-semibold text-foreground",
        h2: "font-semibold text-foreground",
        h3: "font-medium text-foreground",
        h4: "font-medium text-foreground",
        h5: "font-medium text-foreground",
        h6: "font-medium text-foreground",
        p: "font-normal text-foreground",
        span: "font-normal text-foreground",
        label: "font-medium text-foreground",
        caption: "font-normal text-muted-foreground",
        code: "font-mono text-foreground",
        blockquote: "font-normal text-muted-foreground italic",
      },
      size: {
        xs: "text-xs",
        sm: "text-sm",
        base: "text-base",
        lg: "text-lg",
        xl: "text-xl",
        "2xl": "text-2xl",
        "3xl": "text-3xl",
        "4xl": "text-4xl",
        "5xl": "text-5xl",
        "6xl": "text-6xl",
      },
      weight: {
        light: "font-light",
        normal: "font-normal",
        medium: "font-medium",
        semibold: "font-semibold",
        bold: "font-bold",
        extrabold: "font-extrabold",
      },
      align: {
        left: "text-left",
        center: "text-center",
        right: "text-right",
        justify: "text-justify",
      },
      color: {
        default: "text-foreground",
        muted: "text-muted-foreground",
        primary: "text-primary",
        secondary: "text-secondary-foreground",
        destructive: "text-destructive",
        accent: "text-accent-foreground",
      },
    },
    defaultVariants: {
      variant: "p",
      size: "base",
      weight: "normal",
      align: "left",
      color: "default",
    },
  }
)

export interface TypographyProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'color'>,
    VariantProps<typeof typographyVariants> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "label" | "code" | "blockquote"
  children: React.ReactNode
}

const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ className, variant = "p", size, weight, align, color, as, children, ...props }, ref) => {
    // Déterminer automatiquement la balise HTML basée sur la variante si 'as' n'est pas spécifié
    let Component: keyof React.JSX.IntrinsicElements
    if (as) {
      Component = as
    } else if (variant?.startsWith('h')) {
      Component = variant as keyof React.JSX.IntrinsicElements
    } else if (variant === 'caption' || variant === 'span') {
      Component = 'span'
    } else if (variant === 'code') {
      Component = 'code'
    } else if (variant === 'label') {
      Component = 'label'
    } else if (variant === 'blockquote') {
      Component = 'blockquote'
    } else {
      Component = 'p'
    }

    return React.createElement(
      Component,
      {
        ref,
        className: cn(typographyVariants({ variant, size, weight, align, color, className })),
        ...props
      },
      children
    )
  }
)
Typography.displayName = "Typography"

// Composants spécialisés pour une utilisation plus simple
export const Heading = React.forwardRef<HTMLHeadingElement, Omit<TypographyProps, 'variant' | 'as'>>(
  ({ size = "2xl", weight = "semibold", className, children, ...props }, ref) => (
    <Typography
      ref={ref}
      variant="h1"
      size={size}
      weight={weight}
      className={className}
      {...props}
    >
      {children}
    </Typography>
  )
)
Heading.displayName = "Heading"

export const Text = React.forwardRef<HTMLParagraphElement, Omit<TypographyProps, 'variant' | 'as'>>(
  ({ size = "base", weight = "normal", className, children, ...props }, ref) => (
    <Typography
      ref={ref}
      variant="p"
      size={size}
      weight={weight}
      className={className}
      {...props}
    >
      {children}
    </Typography>
  )
)
Text.displayName = "Text"

export const Caption = React.forwardRef<HTMLSpanElement, Omit<TypographyProps, 'variant' | 'as'>>(
  ({ size = "sm", weight = "normal", className, children, ...props }, ref) => (
    <Typography
      ref={ref}
      variant="caption"
      size={size}
      weight={weight}
      className={className}
      {...props}
    >
      {children}
    </Typography>
  )
)
Caption.displayName = "Caption"

export const Code = React.forwardRef<HTMLElement, Omit<TypographyProps, 'variant' | 'as'>>(
  ({ size = "sm", weight = "normal", className, children, ...props }, ref) => (
    <Typography
      ref={ref}
      variant="code"
      as="span"
      size={size}
      weight={weight}
      className={cn("bg-muted px-1.5 py-0.5 rounded-md", className)}
      {...props}
    >
      {children}
    </Typography>
  )
)
Code.displayName = "Code"

export { Typography, typographyVariants }
