"use client"

import { cn } from "../utils"
import { WorkflowStepper, type WorkflowStep } from "./workflow-stepper"
import {
  WorkflowDocumentList,
  type WorkflowDocument,
} from "./workflow-document-list"

export interface WorkflowPanelProps {
  /** Étapes du workflow (passées au WorkflowStepper) */
  steps: WorkflowStep[]
  /** WorkflowStepper disabled ? */
  isDisabled?: boolean
  /** Documents à afficher sous le stepper */
  documents?: WorkflowDocument[]
  /** Classes CSS supplémentaires */
  className?: string
}

/**
 * WorkflowPanel — Compose WorkflowStepper + WorkflowDocumentList
 *
 * Affiche les étapes du workflow en pleine largeur, puis une liste
 * de documents en retrait (marges latérales) pour simuler un effet
 * de cartes empilées en profondeur.
 */
export function WorkflowPanel({
  steps,
  isDisabled,
  documents = [],
  className,
}: WorkflowPanelProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      {/* Stepper — pleine largeur, au-dessus des documents */}
      <div className="relative z-10">
        <WorkflowStepper steps={steps} isDisabled={isDisabled} />
      </div>

      {/* Documents — marges latérales pour effet de profondeur, derrière le stepper */}
      {documents.length > 0 && (
        <div className="mx-1 -mt-px relative z-0">
          <WorkflowDocumentList
            documents={documents}
            className="rounded-t-none border-0 border-x border-b pt-2"
          />
        </div>
      )}
    </div>
  )
}
