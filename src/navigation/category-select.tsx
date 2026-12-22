'use client';

import { useId } from 'react';
import { cn } from '../utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select';
import type { CategoryItem } from './category-sidebar';

export interface CategorySelectProps {
  /** Liste des catégories, les mêmes que celles de `CategorySidebar`. */
  categories: CategoryItem[];
  /** ID de la catégorie sélectionnée. */
  selectedId: string;
  /** Callback quand une catégorie est sélectionnée. */
  onSelect: (id: string) => void;
  /**
   * Titre affiché au-dessus du champ, et son nom accessible.
   * @default "Catégories"
   */
  title?: string;
  className?: string;
}

/**
 * CategorySelect — l'équivalent sur téléphone de `CategorySidebar`.
 *
 * Sur un petit écran, la colonne latérale écraserait le contenu : la même
 * liste devient une liste déroulante placée au-dessus. Les deux s'utilisent
 * ensemble, l'une masquée sous `md`, l'autre au-dessus.
 */
export function CategorySelect({ categories, selectedId, onSelect, title = 'Catégories', className }: CategorySelectProps) {
  const id = useId();
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-muted-foreground uppercase">
        {title}
      </label>
      <Select value={selectedId} onValueChange={onSelect}>
        <SelectTrigger id={id} aria-label={title} className="w-full bg-card">
          <SelectValue placeholder={title} />
        </SelectTrigger>
        <SelectContent>
          {categories.map((category) => (
            <SelectItem key={category.id} value={category.id}>
              {category.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
