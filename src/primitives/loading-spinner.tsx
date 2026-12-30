'use client';

import React from 'react';
import { cn } from '../utils';

interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'secondary';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  variant = 'default',
  className,
  ...props
}) => {
  const sizeClasses = {
    small: 'h-4 w-4',
    medium: 'h-6 w-6',
    large: 'h-8 w-8'
  };

  const variantClasses = {
    default: 'text-primary',
    secondary: 'text-muted-foreground'
  };

  return (
    <div
      className={cn('flex items-center justify-center', className)}
      {...props}
    >
      <div
        className={cn(
          // Rail visible (la couleur à 15 %) et arc plein en haut : le loader garde sa
          // forme quel que soit l'arrondi du thème, d'un carré qui tourne à un cercle.
          'animate-spin rounded-sm border-2 border-solid border-current/15 border-t-current',
          sizeClasses[size],
          variantClasses[variant]
        )}
        role="status"
        aria-label="Loading"
      >
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
};

export default LoadingSpinner;
