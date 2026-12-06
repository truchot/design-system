import { ReactNode } from 'react';
import { cn } from '../utils';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Composant PageContainer pour wrapper le contenu principal d'une page.
 *
 * Padding horizontal **identique à celui de `PageHeader`** — `px-4 lg:px-6` —
 * pour que le titre et le contenu s'alignent sur un même bord. Il valait `p-6`
 * fixe, ce qui décalait le corps de 8 px sous `lg`.
 *
 * ⚠️ Un appelant qui veut sortir du padding doit écrire `p-0 lg:px-0`, et non
 * `p-0` seul : `tailwind-merge` ne fusionne qu'à variante égale, donc un `p-0`
 * sans variante laisse survivre le `lg:px-6` posé ici.
 */
export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <main className={cn('flex-1 px-4 py-6 lg:px-6', className)}>
      {children}
    </main>
  );
}
