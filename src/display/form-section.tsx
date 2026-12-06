/**
 * FormSection — standardized form section wrapper
 *
 * Provides a consistent structure for grouping form fields:
 * - Optional title and description
 * - Harmonious spacing
 * - Support for vertical / horizontal / grid layouts
 */

'use client';

import { ReactNode } from 'react';

import { cn } from '../utils';
import { Label } from '../primitives/label';

export interface FormSectionProps {
  title?: string;
  description?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  layout?: 'vertical' | 'horizontal' | 'grid';
  columns?: number;
}

export function FormSection({
  title,
  description,
  required = false,
  children,
  className,
  layout = 'vertical',
  columns = 1,
}: FormSectionProps) {
  const getLayoutClasses = () => {
    switch (layout) {
      case 'horizontal':
        return 'flex flex-row gap-4 items-start';
      case 'grid':
        return `grid grid-cols-${columns} gap-4`;
      default:
        return 'space-y-2';
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      {/* Section header */}
      {(title || description) && (
        <div className="space-y-1">
          {title && (
            <Label className="text-base font-semibold">
              {title}
              {required && <span className="text-destructive ml-1">*</span>}
            </Label>
          )}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}

      {/* Section content */}
      <div className={getLayoutClasses()}>{children}</div>
    </div>
  );
}
