import type { ComponentProps } from 'react';
import { cn } from '../utils';
import { brandingColors as brand } from '../tokens/colors';

/**
 * Carte mise en avant, reprise du site example.com : fond blanc et bordure en
 * dégradé rose dragée → mauve → lavande. Une par écran, pour l'information
 * principale.
 */
export function HighlightCard({ className, style, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn('rounded-2xl border-2 border-transparent p-6 lg:p-7', className)}
      style={{
        background: `linear-gradient(#fff, #fff) padding-box, linear-gradient(90deg, ${brand.Rose} 0%, ${brand.Mauve} 50%, ${brand.Lavande} 100%) border-box`,
        ...style,
      }}
      {...props}
    />
  );
}
