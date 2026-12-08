"use client"

import { toast } from "sonner"
import { X, CheckCircle, AlertCircle, AlertTriangle, Info, Inbox } from "../icons"
import React from "react"

interface ToastAction {
  label: string
  onClick: () => void
  variant?: "primary" | "secondary"
}

interface CustomToastOptions {
  title: string
  description?: string
  icon?: React.ReactNode
  actions?: ToastAction[]
  duration?: number
}

// Helper pour créer un toast personnalisé avec actions
export const createCustomToast = (options: CustomToastOptions) => {
  const { title, description, icon, actions, duration = 5000 } = options

  return toast.custom(
    (t) => (
      <div className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-lg ring-1 ring-border">
        <div className="p-4">
          <div className="flex items-start">
                         {icon && (
               <div className="shrink-0">
                 <div className="size-6 text-muted-foreground" aria-hidden="true">
                   {icon}
                 </div>
               </div>
             )}
            <div className={`w-0 flex-1 pt-0.5 ${icon ? 'ml-3' : ''}`}>
              <p className="text-sm font-medium">
                {title}
              </p>
              {description && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              )}
              {actions && actions.length > 0 && (
                <div className="mt-3 flex space-x-7">
                  {actions.map((action, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        action.onClick()
                        toast.dismiss(t)
                      }}
                      className={`rounded-md bg-popover text-sm font-medium focus:ring-2 focus:ring-ring focus:ring-offset-2 ring-offset-popover focus:outline-hidden transition-colors ${
                        action.variant === "primary"
                          ? "text-brand hover:text-brand/80"
                          : "text-foreground hover:text-muted-foreground"
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="ml-4 flex shrink-0">
              <button
                type="button"
                onClick={() => toast.dismiss(t)}
                className="inline-flex rounded-md bg-popover text-muted-foreground hover:text-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 ring-offset-popover focus:outline-hidden transition-colors"
              >
                <span className="sr-only">Fermer</span>
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    ),
    { duration }
  )
}

// Helpers pré-configurés pour différents types de toasts
export const toastHelpers = {
  // Toast de succès avec actions optionnelles
  success: (title: string, options?: Omit<CustomToastOptions, 'title'>) => {
    return createCustomToast({
      title,
      icon: <CheckCircle />,
      ...options
    })
  },

  // Toast d'erreur avec actions optionnelles
  error: (title: string, options?: Omit<CustomToastOptions, 'title'>) => {
    return createCustomToast({
      title,
      icon: <AlertCircle />,
      ...options
    })
  },

  // Toast d'avertissement avec actions optionnelles
  warning: (title: string, options?: Omit<CustomToastOptions, 'title'>) => {
    return createCustomToast({
      title,
      icon: <AlertTriangle />,
      ...options
    })
  },

  // Toast d'information avec actions optionnelles
  info: (title: string, options?: Omit<CustomToastOptions, 'title'>) => {
    return createCustomToast({
      title,
      icon: <Info />,
      ...options
    })
  },

  // Toast de notification (style de l'exemple)
  notification: (title: string, options?: Omit<CustomToastOptions, 'title'>) => {
    return createCustomToast({
      title,
      icon: <Inbox />,
      ...options
    })
  },

  // Toast avec icône personnalisée
  custom: createCustomToast
}

// Exemple d'utilisation :
// toastHelpers.notification("Discussion moved", {
//   description: "Lorem ipsum dolor sit amet consectetur adipisicing elit oluptatum tenetur.",
//   actions: [
//     { label: "Undo", onClick: () => console.log("Undo"), variant: "primary" },
//     { label: "Dismiss", onClick: () => console.log("Dismiss"), variant: "secondary" }
//   ]
// })
