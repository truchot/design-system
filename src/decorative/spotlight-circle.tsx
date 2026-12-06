import type { ReactNode } from 'react';
import { cn } from '../utils';

interface SpotlightCircleProps {
  children: ReactNode;
  /** Classes ajoutées au conteneur, qui occupe la place restante (`flex-1`) de son parent. */
  className?: string;
  /** Classes ajoutées au disque, par exemple pour imposer sa taille sur mobile. */
  discClassName?: string;
}

/**
 * Grand disque blanc centré derrière un contenu centré (état vide « Clés API »,
 * pages d'autorisation des agents IA). Le disque suit la largeur du conteneur
 * sous `lg`, sa hauteur au-delà, et peut déborder : au parent de le rogner.
 */
export function SpotlightCircle({ children, className, discClassName }: SpotlightCircleProps) {
  return (
    <div className={cn('relative flex flex-1 flex-col items-center justify-center gap-4 text-center', className)}>
      <span
        aria-hidden
        className={cn(
          'absolute left-1/2 top-1/2 z-0 aspect-square w-full -translate-x-1/2 -translate-y-1/2 scale-125 rounded-full bg-white lg:h-full lg:w-auto lg:scale-110',
          discClassName,
        )}
      />
      <div className="relative z-[1] flex flex-col items-center gap-4 px-4 lg:px-6">{children}</div>
    </div>
  );
}
