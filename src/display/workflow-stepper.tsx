"use client"

import * as React from "react"
import { LucideIcon, Check, Clock, AlertCircle, Lock } from "../icons"

import { cn } from "../utils"
import { Card } from "./card"
import { Badge } from "../primitives/badge"
import { StatusIcon } from "./status-icon"
import { ModuleIcon } from "./module-icon"

export interface WorkflowStep {
  id: string
  title: string
  /** Single line, multiple detail lines, or custom React content */
  description: string | string[] | React.ReactNode
  icon: LucideIcon
  status: "completed" | "in-progress" | "pending" | "blocked"
  /** Custom action label badge (default: "À compléter" for in-progress) */
  actionLabel?: string
  progress?: number
  actions?: Array<{
    label: string
    onClick: () => void
    variant?: "default" | "outline" | "secondary"
  }>
}

export interface WorkflowStepperProps {
  steps: WorkflowStep[]
  isDisabled?: boolean
  className?: string
}

export interface WorkflowStepCardProps {
  step: WorkflowStep
  isDisabled?: boolean
}

const statusIconMap: Record<WorkflowStep["status"], LucideIcon> = {
  completed: Check,
  "in-progress": Clock,
  pending: AlertCircle,
  blocked: Lock,
}

/**
 * WorkflowStepCard - Carte individuelle d'une étape du workflow
 */
export function WorkflowStepCard({ step, isDisabled }: WorkflowStepCardProps) {
  const isInProgress = step.status === "in-progress"
  const isBlocked = step.status === "blocked"
  const StatusIconLucide = statusIconMap[step.status]

  // Determine badge label: custom actionLabel, or default "À compléter" for in-progress
  const badgeLabel = step.actionLabel ?? (isInProgress ? "À compléter" : undefined)

  return (
    <Card
      onClick={() => step.actions?.[0]?.onClick()}
      className={cn(
        "relative bg-white shadow-none gap-0 text-gray-900 rounded-sm border p-4 pt-3 pl-3 transition-all duration-300",
        {
          "bg-black/5 cursor-not-allowed": isBlocked || isDisabled,
          "cursor-pointer hover:border-black/20 hover:scale-102 hover:shadow-lg":
            !isBlocked && !isDisabled,
        }
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ModuleIcon icon={step.icon} disabled={isBlocked || isDisabled} />
          <span className="font-medium text-sm">{step.title}</span>
        </div>
        <StatusIcon
          variant={step.status}
          icon={StatusIconLucide}
          position={isBlocked ? "absolute-inset" : "absolute"}
        />
      </div>

      <div className="pl-11 pb-1">
        <div className="text-xs text-muted-foreground leading-relaxed">
          {Array.isArray(step.description)
            ? step.description.map((line, i) => (
                <div key={i} className={isBlocked ? "font-medium" : undefined}>
                  {line}
                </div>
              ))
            : typeof step.description === "string"
              ? step.description
              : step.description}
        </div>
      </div>

      {badgeLabel && !isBlocked && !isDisabled && (
        <div className="absolute bottom-4 right-4">
          <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-xs font-medium">
            {badgeLabel}
          </Badge>
        </div>
      )}
    </Card>
  )
}

/**
 * WorkflowStepper - Affiche un ensemble d'étapes de workflow
 *
 * Composant générique pour visualiser un processus multi-étapes
 * avec 4 statuts : completed, in-progress, pending, blocked.
 *
 * @example
 * ```tsx
 * <WorkflowStepper
 *   steps={[
 *     { id: '1', title: 'Étape 1', description: '...', icon: FileText, status: 'completed' },
 *     { id: '2', title: 'Étape 2', description: '...', icon: Users, status: 'in-progress' },
 *   ]}
 * />
 * ```
 */
export function WorkflowStepper({
  steps,
  isDisabled = false,
  className,
}: WorkflowStepperProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {steps.map((step) => (
        <WorkflowStepCard key={step.id} step={step} isDisabled={isDisabled} />
      ))}
    </div>
  )
}
