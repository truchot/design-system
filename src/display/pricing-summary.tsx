/**
 * PRICING SUMMARY CARD COMPONENT - Global Design System
 *
 * REFACTORING APPLIED:
 * - Extract Component: Pricing summary extracted from domain-specific modules
 * - Single Responsibility: Dedicated to displaying pricing breakdown
 * - Pure Component: No internal state, only display logic
 * - French Compliance: TVA and currency formatting for French market
 * - Design System Integration: Reusable across all modules
 *
 * COMPONENT RESPONSIBILITIES:
 * - Display subtotal HT (excluding tax)
 * - Display TVA amount (20% French standard rate)
 * - Display total TTC (including tax)
 * - Format amounts in French currency format
 * - Provide clear pricing breakdown for users
 *
 * USAGE:
 * ```tsx
 * <PricingSummaryCard
 *   calculations={{ subtotal: 1000, tva: 200, total: 1200 }}
 *   formatCurrency={(amount) => amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
 * />
 * ```
 */

import React from 'react';
import { Card } from './card';
import { cn } from '../utils';

/**
 * French TVA display text constant
 * Default French VAT rate: 20%
 */
export const FRENCH_TVA_DISPLAY_TEXT = '20%';

/**
 * Pricing calculations interface
 * These should come from PricingCalculatorService or similar business logic
 */
export interface PricingCalculations {
  subtotal: number;  // Sous-total HT
  tva: number;       // TVA (20%)
  total: number;     // Total TTC
}

/**
 * Props interface for PricingSummaryCard
 *
 * EXTRACT INTERFACE PATTERN:
 * - Clear component contract
 * - Type safety for pricing data
 * - Documentation of expected calculations
 */
export interface PricingSummaryCardProps {
  /**
   * Pricing breakdown calculations
   * These should come from PricingCalculatorService
   */
  calculations: PricingCalculations;

  /**
   * Currency formatting function
   * Should format amounts according to French locale
   * @example (amount) => amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
   */
  formatCurrency: (amount: number) => string;

  /**
   * Visual variant
   * - "card": Card-style with subtle background (default)
   * - "section": Section-style with muted background
   */
  variant?: 'card' | 'section';

  /**
   * TVA display text (default: "20%")
   */
  tvaDisplayText?: string;

  /**
   * Custom heading text (default: "Récapitulatif")
   */
  heading?: string;

  /**
   * Additional CSS classes for customization
   */
  className?: string;

  /**
   * Action sous le récapitulatif (par exemple un bouton « Créer un devis »),
   * fournie par l'application.
   */
  action?: React.ReactNode;
}

/**
 * Pricing Summary Card Component
 *
 * EXTRACT COMPONENT REFACTORING:
 * - Pure component with no internal state
 * - Focused on pricing display responsibility
 * - Consistent French business terminology
 * - Configurable styling via variants
 */
export function PricingSummaryCard({
  calculations,
  formatCurrency,
  variant = 'card',
  tvaDisplayText = FRENCH_TVA_DISPLAY_TEXT,
  heading = 'Récapitulatif',
  className,
  action,
}: PricingSummaryCardProps) {
  // Variant-specific styling
  const containerStyles = {
    card: 'p-4 rounded-sm border-none shadow-none bg-background text-foreground',
    section: 'p-4 bg-muted/30',
  };

  const headingStyles = {
    card: 'text-lg font-semibold',
    section: 'font-semibold mb-3',
  };

  const spacingStyles = {
    card: 'space-y-2 py-2',
    section: 'space-y-2',
  };

  return (
    <Card className={cn(containerStyles[variant], 'tabular-nums', className)}>
      <h3 className={headingStyles[variant]}>{heading}</h3>
      <div className={spacingStyles[variant]}>
        <div className="flex justify-between">
          <span>Sous-total HT</span>
          <span>{formatCurrency(calculations.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>TVA ({tvaDisplayText})</span>
          <span>{formatCurrency(calculations.tva)}</span>
        </div>
        <div className="flex justify-between pt-4 border-t font-semibold">
          <span>Total TTC</span>
          <span>{formatCurrency(calculations.total)}</span>
        </div>
      </div>
      {action && <div className="pt-4 mt-2 border-t">{action}</div>}
    </Card>
  );
}

/**
 * Alias for backward compatibility
 * Use PricingSummaryCard directly in new code
 */
export const PricingSummary = PricingSummaryCard;

/**
 * Alternative variant with section styling
 * Convenience wrapper for variant="section"
 */
export function PricingSummarySection({
  calculations,
  formatCurrency,
  tvaDisplayText,
  heading,
  className,
}: Omit<PricingSummaryCardProps, 'variant'>) {
  return (
    <PricingSummaryCard
      calculations={calculations}
      formatCurrency={formatCurrency}
      variant="section"
      tvaDisplayText={tvaDisplayText}
      heading={heading}
      className={className}
    />
  );
}
