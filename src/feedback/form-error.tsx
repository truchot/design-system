import React from 'react';

export interface FormErrorProps {
  errors?: string[];
  className?: string;
}

export function FormError({ errors, className }: FormErrorProps) {
  if (!errors || errors.length === 0) return null;
  return (
    <div className={"text-destructive text-sm mt-1 " + (className || "") }>
      {errors.map((err, i) => (
        <div key={i}>{err}</div>
      ))}
    </div>
  );
}
