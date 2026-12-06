import { type ReactNode } from 'react';
import { Lock, Check } from '../icons';
import { cn } from '../utils';
import { Badge } from '../primitives/badge';

export type IntegrationCardStatus = 'available' | 'configured' | 'unavailable';

export interface IntegrationCardProps {
  /**
   * Nom de l'intégration
   */
  name: string;

  /**
   * Description courte de l'intégration
   */
  description: string;

  /**
   * Icône ou logo de l'intégration (ReactNode pour supporter images, SVG, composants)
   */
  icon: ReactNode;

  /**
   * Statut de l'intégration
   * - `available` : disponible et cliquable
   * - `configured` : configuré (badge vert "Configuré")
   * - `unavailable` : pas encore disponible (grisé + cadenas)
   */
  status?: IntegrationCardStatus;

  /**
   * Callback au clic (uniquement si status !== 'unavailable')
   */
  onClick?: () => void;

  /**
   * Classes CSS supplémentaires
   */
  className?: string;
}

/**
 * IntegrationCard — Carte d'intégration réutilisable
 *
 * Affiche une intégration avec son icône, nom, description et statut.
 * Trois états : disponible, configuré, pas encore disponible.
 */
export function IntegrationCard({
  name,
  description,
  icon,
  status = 'available',
  onClick,
  className,
}: IntegrationCardProps) {
  const isClickable = status !== 'unavailable';

  return (
    <div
      className={cn(
        'border rounded-md p-4 flex flex-col gap-4',
        isClickable
          ? 'bg-card cursor-pointer transition-shadow hover:shadow-md'
          : 'cursor-not-allowed',
        className
      )}
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
    >
      {/* Header: icon + status */}
      <div className="flex items-start justify-between">
        <div className="flex-shrink-0">{icon}</div>
        <IntegrationCardStatus status={status} />
      </div>

      {/* Content: name + description */}
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-normal text-foreground">{name}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {description}
        </p>
      </div>
    </div>
  );
}

function IntegrationCardStatus({ status }: { status: IntegrationCardStatus }) {
  switch (status) {
    case 'configured':
      return (
        <Badge variant="success">
          <Check className="size-3" />
          Configuré
        </Badge>
      );
    case 'unavailable':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          Pas encore disponible
          <Lock className="size-3.5" />
        </span>
      );
    default:
      return null;
  }
}
