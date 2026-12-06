import { ReactNode } from 'react';
import { cn } from '../utils';

interface PageLayoutProps {
  children: ReactNode;
  className?: string;
}

/**
 * Composant PageLayout pour wrapper toute la page
 * Structure de base : flex flex-col bg-background min-h-screen
 */
export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <div className={cn('flex flex-1 flex-col bg-background', className)}>
      {children}
    </div>
  );
}
