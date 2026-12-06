import * as React from "react"

export interface PricingBreakdownProps {
  /** Pre-formatted "Total HT" amount (e.g. "3 600,00 €"). */
  ht: string
  /** Pre-formatted "TVA" amount. */
  tva: string
  /** Pre-formatted "Total TTC" amount. */
  ttc: string
}

/**
 * PricingBreakdown — the HT / TVA / TTC three-line summary shown in a workflow
 * card's details area.
 *
 * Pure/presentational: it renders already-formatted amounts, so pricing
 * computation and currency formatting stay in the domain layer. The same layout
 * backs the real dashboard (PricingDetails) and the login preview mockup.
 */
export function PricingBreakdown({ ht, tva, ttc }: PricingBreakdownProps) {
  return (
    <div className="space-y-0.5 text-xs text-muted-foreground">
      <div>Total HT : {ht}</div>
      <div>TVA : {tva}</div>
      <div className="font-medium text-foreground">Total TTC : {ttc}</div>
    </div>
  )
}
