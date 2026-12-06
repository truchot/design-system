'use client';

import { ReactNode } from 'react';
import { cn } from '../utils';

interface BackgroundPatternProps {
  children?: ReactNode;
  className?: string;
  variant?: 'lines' | 'complex-lines' | 'grid-dots' | 'dots' | 'grid' | 'dashes';
  density?: 'sparse' | 'normal' | 'dense';
  opacity?: 'light' | 'medium' | 'strong';
}

const patternVariants = {
  lines: {
    sparse: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_8px,var(--border)_8px,var(--border)_9px)]',
    normal: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,var(--border)_6px,var(--border)_7px)]',
    dense: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_4px,var(--border)_4px,var(--border)_5px)]'
  },
  'complex-lines': {
    sparse: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_12px,var(--border)_12px,var(--border)_13px,transparent_13px,transparent_20px,var(--border)_20px,var(--border)_21px,transparent_21px,transparent_28px,var(--border)_28px,var(--border)_29px)]',
    normal: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_8px,var(--border)_8px,var(--border)_9px,transparent_9px,transparent_16px,var(--border)_16px,var(--border)_17px,transparent_17px,transparent_24px,var(--border)_24px,var(--border)_25px)]',
    dense: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,var(--border)_6px,var(--border)_7px,transparent_7px,transparent_12px,var(--border)_12px,var(--border)_13px,transparent_13px,transparent_18px,var(--border)_18px,var(--border)_19px)]'
  },
  'grid-dots': {
    sparse: 'bg-muted bg-[repeating-linear-gradient(var(--brand)_0px,var(--brand)_3px,transparent_3px,transparent_10px),repeating-linear-gradient(to_right,var(--brand)_0px,var(--brand)_3px,transparent_3px,transparent_10px)] bg-[size:30px_30px]',
    normal: 'dotted-grid-pattern',
    dense: 'bg-muted bg-[repeating-linear-gradient(var(--brand)_0px,var(--brand)_2px,transparent_2px,transparent_4px),repeating-linear-gradient(to_right,var(--brand)_0px,var(--brand)_2px,transparent_2px,transparent_4px)] bg-[size:15px_15px]'
  },
  dots: {
    sparse: 'bg-[radial-gradient(circle_1px_at_20px_20px,var(--border)_1px,transparent_0)] bg-[length:40px_40px]',
    normal: 'bg-[radial-gradient(circle_1px_at_15px_15px,var(--border)_1px,transparent_0)] bg-[length:30px_30px]',
    dense: 'bg-[radial-gradient(circle_1px_at_10px_10px,var(--border)_1px,transparent_0)] bg-[length:20px_20px]'
  },
  grid: {
    sparse: 'bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:40px_40px]',
    normal: 'bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:30px_30px]',
    dense: 'bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:20px_20px]'
  },
  dashes: {
    sparse: 'bg-[repeating-linear-gradient(to_right,var(--brand)_0px,var(--brand)_10px,transparent_10px,transparent_30px)]',
    normal: 'bg-[repeating-linear-gradient(to_right,var(--brand)_0px,var(--brand)_8px,transparent_8px,transparent_20px)]',
    dense: 'bg-[repeating-linear-gradient(to_right,var(--brand)_0px,var(--brand)_6px,transparent_6px,transparent_15px)]'
  }
};

const opacityVariants = {
  light: 'opacity-30',
  medium: 'opacity-60',
  strong: 'opacity-90'
};

export function BackgroundPattern({
  children,
  className,
  variant = 'lines',
  density = 'normal',
  opacity = 'medium'
}: BackgroundPatternProps) {
  const patternClass = patternVariants[variant][density];
  const opacityClass = opacityVariants[opacity];

  return (
    <div className={cn(
      'relative w-full h-full',
      patternClass,
      opacityClass,
      className
    )}>
      {children}
    </div>
  );
}
