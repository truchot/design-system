'use client';

import { cn } from '../utils';
import { Button } from '../primitives/button';

export interface CategoryItem {
  /**
   * Identifiant unique de la catégorie
   */
  id: string;

  /**
   * Libellé affiché
   */
  label: string;
}

export interface CategorySidebarProps {
  /**
   * Liste des catégories à afficher
   */
  categories: CategoryItem[];

  /**
   * ID de la catégorie sélectionnée
   */
  selectedId: string;

  /**
   * Callback quand une catégorie est sélectionnée
   */
  onSelect: (id: string) => void;

  /**
   * Titre de la section (affiché en uppercase au-dessus des items)
   * @default "Catégories"
   */
  title?: string;

  /**
   * Classes CSS supplémentaires
   */
  className?: string;
}

/**
 * CategorySidebar — Sidebar de filtrage par catégories
 *
 * Affiche une liste de catégories avec un item actif mis en surbrillance.
 * Réutilisable pour tout écran nécessitant un filtre latéral.
 */
export function CategorySidebar({
  categories,
  selectedId,
  onSelect,
  title = 'Catégories',
  className,
}: CategorySidebarProps) {
  return (
    <aside
      className={cn(
        'border-r py-4 flex flex-col gap-6 w-[var(--sidebar-width,220px)] flex-shrink-0 sticky top-0 h-screen overflow-y-auto',
        className
      )}
    >
      <div className="px-4 lg:px-6 flex flex-col gap-3">
        {/* Header */}
        <div className="h-7 flex items-center px-2 py-1">
          <span className="text-sm font-medium text-muted-foreground uppercase">
            {title}
          </span>
        </div>

        {/* Menu items */}
        <nav className="flex flex-col gap-1">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant="ghost"
              onClick={() => onSelect(category.id)}
              className={cn(
                'flex items-center justify-start p-2 rounded text-sm font-medium text-left w-full transition-colors',
                selectedId === category.id
                  ? 'bg-card text-foreground'
                  : 'text-muted-foreground hover:bg-card/50'
              )}
            >
              {category.label}
            </Button>
          ))}
        </nav>
      </div>
    </aside>
  );
}
