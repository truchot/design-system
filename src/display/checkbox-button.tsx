'use client';

import * as React from 'react';
import { Label } from '../primitives/label';
import { cn } from '../utils';
import { Input, inputClassName } from '../primitives/input';
import { Checkbox } from '../primitives/checkbox';

/**
 * CheckboxButton - Un composant de bouton checkbox accessible et réutilisable
 *
 * Ce composant combine les avantages d'un bouton cliquable avec l'accessibilité
 * d'un checkbox standard. Il utilise un input checkbox masqué et un label
 * stylisé pour créer une zone cliquable étendue.
 *
 * @example
 * ```tsx
 * <CheckboxButton
 *   id="option-1"
 *   checked={isEnabled}
 *   onCheckedChange={setIsEnabled}
 *   label="Activer l'option"
 *   description="Description optionnelle"
 * />
 * ```
 */
interface CheckboxButtonProps {
  /** ID unique pour l'input checkbox */
  id: string;
  /** État actuel du checkbox */
  checked: boolean;
  /** Callback appelé quand l'état change */
  onCheckedChange: (checked: boolean) => void;
  /**
   * Texte principal du bouton. Il peut contenir un lien : cliquer le lien
   * l'ouvre sans cocher la case (un élément interactif dans un label ne
   * l'active pas).
   */
  label: React.ReactNode;
  /** Description optionnelle affichée sous le label */
  description?: string;
  /** Classes CSS supplémentaires */
  className?: string;
  /** Désactive le bouton */
  disabled?: boolean;
}

export function CheckboxButton({
  id,
  checked,
  onCheckedChange,
  label,
  description,
  className,
  disabled = false
}: CheckboxButtonProps) {
  return (
    <div className={cn("relative", className)}>
      <Input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onCheckedChange(e.target.checked)}
        disabled={disabled}
        className="sr-only"
        aria-describedby={description ? `${id}-description` : undefined}
      />
      <Label
        htmlFor={id}
        className={cn(
          inputClassName,
          "focus-within:ring-2 focus-within:ring-offset-2 ring-offset-background focus-within:ring-ring",
          disabled && "opacity-50 cursor-not-allowed hover:border-border hover:bg-transparent"
        )}
      >
        <div className="flex items-center gap-3">
          <Checkbox checked={checked} onCheckedChange={onCheckedChange} size="lg" className="shrink-0" />
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <div className="font-normal">{label}</div>
            {description && (
              <div
                id={`${id}-description`}
                className="text-xs text-muted-foreground"
              >
                {description}
              </div>
            )}
          </div>
        </div>
      </Label>
    </div>
  );
}
