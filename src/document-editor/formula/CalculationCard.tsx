'use client';

import { Button } from '../../index';
import type { EditorCalculation } from './editorCalculations';
import { describeCalculation } from './formulaComposerModel';
import { useFormulaCatalog } from './formulaCatalog';

interface CalculationCardProps {
  calculation: EditorCalculation;
  /** Où se poser, dans le repère de la surface du document. */
  position: { top: number; left: number };
  onEdit(): void;
  onPointerEnter(): void;
  onPointerLeave(): void;
}

/** Ce que montre une pastille de calcul enregistré qu'on survole ou qu'on touche : sa formule, et de quoi la modifier. */
export function CalculationCard({ calculation, position, onEdit, onPointerEnter, onPointerLeave }: CalculationCardProps) {
  const catalog = useFormulaCatalog();
  const { formula, format } = describeCalculation(catalog, calculation.source);
  return (
    <div
      role="group"
      aria-label="Formule enregistrée"
      style={{ top: position.top, left: position.left }}
      onMouseEnter={onPointerEnter}
      onMouseLeave={onPointerLeave}
      className="absolute z-30 flex max-w-sm flex-col gap-2 rounded-xl border border-[var(--toolbar-border)] bg-popover p-3 text-popover-foreground shadow-lg"
    >
      <p className="text-sm font-medium">{calculation.name}</p>
      <p data-formula className="text-sm">
        {formula}
      </p>
      {format !== null && <p className="text-xs text-muted-foreground">Format {format}</p>}
      <Button type="button" variant="outline" size="sm" className="self-start" onClick={onEdit}>
        Modifier la formule
      </Button>
    </div>
  );
}
