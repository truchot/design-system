import * as React from "react"
import { cn } from "../utils"
import { ProgressSegments } from "../display/progress-segments"

interface OnboardingStepProps {
  /** Titre de l'écran, en grand, sous l'illustration. */
  title: string
  description?: React.ReactNode
  /** Étape courante d'un parcours en plusieurs étapes ; sans elle, pas de progression. */
  currentStep?: number
  totalSteps?: number
  stepTitle?: string
  stepDescription?: string
  /** Illustration au-dessus du titre (mascotte, pictogramme…). */
  illustration?: React.ReactNode
  /** Panneau de droite sur grand écran, en général l'aperçu de l'app. */
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}

/**
 * Mise en page commune de l'onboarding (organisme et formateur), sur le modèle
 * de l'accueil de l'organisme : illustration, grand titre, contenu centré et
 * aperçu de l'app à droite sur grand écran.
 */
export function OnboardingStep({
  title,
  description,
  currentStep,
  totalSteps,
  stepTitle,
  stepDescription,
  illustration,
  aside,
  children,
  className,
}: OnboardingStepProps) {
  const hasSteps = currentStep !== undefined && totalSteps !== undefined && totalSteps > 0
  const stepLabel = hasSteps
    ? `Étape ${currentStep} sur ${totalSteps}${stepTitle ? ` : ${stepTitle}` : ""}`
    : undefined

  return (
    <main
      className={cn(
        "relative flex min-h-svh justify-center gap-6 bg-background p-4 text-foreground sm:p-6 lg:h-svh",
        className,
      )}
    >
      <div className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto py-2">
        <div className="flex w-full max-w-2xl flex-col items-center gap-4">
          {illustration && <div className="w-28 sm:w-36 lg:w-44">{illustration}</div>}
          <h1 className="text-center text-3xl sm:text-4xl lg:text-5xl">{title}</h1>
          {description && <p className="text-center text-muted-foreground">{description}</p>}

          {hasSteps && (
            <div
              role="progressbar"
              aria-label={stepLabel}
              aria-valuemin={1}
              aria-valuenow={currentStep}
              aria-valuemax={totalSteps}
              className="flex w-full flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
                <span>
                  Étape {currentStep} sur {totalSteps}
                </span>
                {stepTitle && <span>{stepTitle}</span>}
              </div>
              <ProgressSegments progress={(currentStep / totalSteps) * 100} segments={totalSteps} />
              {stepDescription && <p className="text-sm text-muted-foreground">{stepDescription}</p>}
            </div>
          )}

          <div className="w-full">{children}</div>
        </div>
      </div>
      {aside && <div className="relative hidden h-full flex-1 lg:block">{aside}</div>}
    </main>
  )
}
