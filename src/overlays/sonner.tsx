"use client"

import { Toaster as Sonner, ToasterProps } from "sonner"
// sonner injecte ce CSS à l'exécution dans un <style> sans nonce, que la CSP
// de production bloque : sans cet import statique, les toasts sont invisibles en prod.
import "sonner/dist/styles.css"
import { CheckCircle, XCircle, AlertTriangle, Info, Loader2 } from "../icons"
import { StatusIcon } from "../display/status-icon"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      position="top-right"
      icons={{
        success: <StatusIcon variant="success" icon={CheckCircle} />,
        error: <StatusIcon variant="error" icon={XCircle} />,
        warning: <StatusIcon variant="warning" icon={AlertTriangle} />,
        info: <StatusIcon variant="info" icon={Info} />,
        loading: <Loader2 className="size-4 animate-spin text-muted-foreground" />,
      }}
      style={
        {
          "--normal-bg": "var(--toast-bg)",
          "--normal-text": "var(--toast-text-primary)",
          "--normal-border": "var(--toast-border)",
        } as React.CSSProperties
      }
      toastOptions={{
        className: "toast-custom",
        duration: 5000,
      }}
      {...props}
    />
  )
}

export { Toaster }
