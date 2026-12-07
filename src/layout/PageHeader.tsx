import { ReactNode } from 'react';
import { Heading } from '../typography';
import { cn } from '../utils';

interface PageHeaderProps {
  title: ReactNode;
  before?: ReactNode;
  /**
   * Élément d'état affiché à droite du titre, sur sa ligne — un badge de
   * statut, par exemple. À distinguer de `children` : un statut n'est pas une
   * action, il reste donc en haut à droite sur mobile au lieu de passer sur sa
   * propre ligne et de s'étirer.
   */
  status?: ReactNode;
  center?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * Composant PageHeader réutilisable pour toutes les pages
 * Structure et marges standardisées : border-b, px-4 lg:px-6, py-4 lg:py-6
 */
export function PageHeader({ title, before, status, center, children, className }: PageHeaderProps) {
  return (
    <header className={cn('border-b border px-4 lg:px-6', className)}>
      {/*
        Sous lg, une grille à deux colonnes : le titre et le `status` partagent
        la première ligne, le CTA occupe la seconde grâce à `col-span-2` — il ne
        peut pas tenir sur la ligne du titre, il passe donc dessous. À partir de
        lg, `lg:flex` neutralise la grille et on retrouve la rangée unique.

        Auparavant titre et CTA étaient tous deux `shrink-0` sur une seule
        rangée : aucun ne pouvait se réduire, et le CTA sortait de l'écran.
      */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-3 py-4 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:py-6">
        <div className="flex min-w-0 items-center gap-2 lg:order-1 lg:shrink-0">
          {before}
          <Heading size="2xl" weight="medium" className="flex items-center">
            {title}
          </Heading>
        </div>
        {status && <div className="justify-self-end lg:order-2 lg:shrink-0">{status}</div>}
        {/*
          Sous lg le CTA occupe toute la largeur : sur sa propre ligne, un
          bouton à largeur naturelle laisserait un vide à sa droite, et la cible
          tactile y gagne. `[&>*]:w-full` étire le bouton lui-même, qui est en
          inline-flex et ne suivrait pas son conteneur.
        */}
        {children && (
          <div className="col-span-2 w-full [&>*]:w-full lg:order-4 lg:col-span-1 lg:w-auto lg:shrink-0 lg:[&>*]:w-auto">
            {children}
          </div>
        )}
        {/*
          `center` (une recherche, par exemple) est un élément de la rangée :
          il prend la place laissée entre le titre et le CTA et rétrécit avec
          elle. Positionné en absolu sur tout l'en-tête, il recouvrait le titre
          dès que la place manquait (« Dossiers de formation » à 1440 px).
        */}
        {center && (
          <div className="col-span-2 flex justify-center lg:order-3 lg:min-w-0 lg:flex-1">
            <div className="w-full max-w-[792px]">{center}</div>
          </div>
        )}
      </div>
    </header>
  );
}
