'use client';

import React from 'react';
import { Button } from './button';
import { Trash2 } from '../icons';
import { cn } from '../utils';

export function TrashButton({ onClick, className, children, variant = "ghost", ...buttonProps }: React.ComponentProps<typeof Button>) {
  const hasChildren = React.Children.count(children) > 0;

  return (
    <Button
      type="button"
      variant={variant}
      size={hasChildren ? "default" : "icon"}
      onClick={onClick}
      className={cn(
        "text-destructive hover:text-destructive-strong",
        variant !== "link" && "hover:bg-destructive/10",
        className
      )}
      {...buttonProps}
    >
      <Trash2 className="w-4 h-4" />
      {children}
    </Button>
  );
}
