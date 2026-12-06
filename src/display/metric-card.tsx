"use client"

import { LucideIcon } from "../icons"

import { cn } from "../utils"
import { Card, CardContent, CardHeader, CardTitle } from "./card"

export interface MetricCardProps {
  title: string
  value: string
  icon: LucideIcon
  trend?: string
  trendColor?: "green" | "red" | "gray"
  className?: string
}

/**
 * MetricCard - Carte de métrique pour tableaux de bord
 *
 * Affiche une métrique avec icône, valeur et tendance optionnelle.
 * Compose Card + CardHeader + CardContent du DS.
 *
 * @example
 * ```tsx
 * <MetricCard
 *   title="Formations actives"
 *   value="42"
 *   icon={GraduationCap}
 *   trend="+12% ce mois"
 *   trendColor="green"
 * />
 * ```
 */
export function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  trendColor = "gray",
  className,
}: MetricCardProps) {
  const trendColorClasses = {
    green: "text-success",
    red: "text-destructive",
    gray: "text-muted-foreground",
  }

  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <p className={cn("text-xs", trendColorClasses[trendColor])}>
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
