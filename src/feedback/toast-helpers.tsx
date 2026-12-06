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
      <div className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg bg-white shadow-lg ring-1 ring-black/5 dark:bg-gray-800 dark:ring-white/10">
        <div className="p-4">
          <div className="flex items-start">
                         {icon && (
               <div className="shrink-0">
                 <div className="size-6 text-gray-400 dark:text-gray-500" aria-hidden="true">
                   {icon}
                 </div>
               </div>
             )}
            <div className={`w-0 flex-1 pt-0.5 ${icon ? 'ml-3' : ''}`}>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {title}
              </p>
              {description && (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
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
                      className={`rounded-md bg-white dark:bg-gray-800 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-hidden transition-colors ${
                        action.variant === "primary"
                          ? "text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                          : "text-gray-700 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-400"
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
                className="inline-flex rounded-md bg-white dark:bg-gray-800 text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-hidden transition-colors"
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
