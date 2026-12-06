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
    sparse: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_8px,#e5e7eb_8px,#e5e7eb_9px)]',
    normal: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,#e5e7eb_6px,#e5e7eb_7px)]',
    dense: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_4px,#e5e7eb_4px,#e5e7eb_5px)]'
  },
  'complex-lines': {
    sparse: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_12px,#e5e7eb_12px,#e5e7eb_13px,transparent_13px,transparent_20px,#e5e7eb_20px,#e5e7eb_21px,transparent_21px,transparent_28px,#e5e7eb_28px,#e5e7eb_29px)]',
    normal: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_8px,#e5e7eb_8px,#e5e7eb_9px,transparent_9px,transparent_16px,#e5e7eb_16px,#e5e7eb_17px,transparent_17px,transparent_24px,#e5e7eb_24px,#e5e7eb_25px)]',
    dense: 'bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,#e5e7eb_6px,#e5e7eb_7px,transparent_7px,transparent_12px,#e5e7eb_12px,#e5e7eb_13px,transparent_13px,transparent_18px,#e5e7eb_18px,#e5e7eb_19px)]'
  },
  'grid-dots': {
    sparse: 'bg-[#e5e5f7] bg-[repeating-linear-gradient(#444cf7_0px,#444cf7_3px,transparent_3px,transparent_10px),repeating-linear-gradient(to_right,#444cf7_0px,#444cf7_3px,transparent_3px,transparent_10px)] bg-[size:30px_30px]',
    normal: 'dotted-grid-pattern',
    dense: 'bg-[#e5e5f7] bg-[repeating-linear-gradient(#444cf7_0px,#444cf7_2px,transparent_2px,transparent_4px),repeating-linear-gradient(to_right,#444cf7_0px,#444cf7_2px,transparent_2px,transparent_4px)] bg-[size:15px_15px]'
  },
  dots: {
    sparse: 'bg-[radial-gradient(circle_1px_at_20px_20px,#e5e7eb_1px,transparent_0)] bg-[length:40px_40px]',
    normal: 'bg-[radial-gradient(circle_1px_at_15px_15px,#e5e7eb_1px,transparent_0)] bg-[length:30px_30px]',
    dense: 'bg-[radial-gradient(circle_1px_at_10px_10px,#e5e7eb_1px,transparent_0)] bg-[length:20px_20px]'
  },
  grid: {
    sparse: 'bg-[linear-gradient(#e5e7eb_1px,transparent_1px),linear-gradient(90deg,#e5e7eb_1px,transparent_1px)] bg-[size:40px_40px]',
    normal: 'bg-[linear-gradient(#e5e7eb_1px,transparent_1px),linear-gradient(90deg,#e5e7eb_1px,transparent_1px)] bg-[size:30px_30px]',
    dense: 'bg-[linear-gradient(#e5e7eb_1px,transparent_1px),linear-gradient(90deg,#e5e7eb_1px,transparent_1px)] bg-[size:20px_20px]'
  },
  dashes: {
    sparse: 'bg-[repeating-linear-gradient(to_right,#444cf7_0px,#444cf7_10px,transparent_10px,transparent_30px)]',
    normal: 'bg-[repeating-linear-gradient(to_right,#444cf7_0px,#444cf7_8px,transparent_8px,transparent_20px)]',
    dense: 'bg-[repeating-linear-gradient(to_right,#444cf7_0px,#444cf7_6px,transparent_6px,transparent_15px)]'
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
