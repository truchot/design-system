'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button, Input, Label, cn, useIsMobile } from '../../index';
import { calculationSource, splitCalculationSource } from './engine/parseCalculation';
import { CALCULATION_NAME_LENGTH } from './engine/calculationName';
import { FormulaField, type FormulaFieldHandle } from './FormulaField';
import { analyseFormula, suggestData } from './formulaComposerModel';
import { useFormulaCatalog } from './formulaCatalog';

/** Un calcul enregistré que l'on modifie : son nom et sa source. */
export interface EditedCalculation {
  name: string;
  source: string;
}

interface FormulaComposerProps {
  /** Le calcul modifié ; absent pour un nouveau calcul. */
  editing?: EditedCalculation;
  /** Sur un écran large : où se poser, dans le repère de la surface du document. */
  position?: { top: number; left: number };
  /** Enregistre ; renvoie le refus à afficher, `null` si c'est enregistré. */
  onSubmit(input: { name: string; source: string }): Promise<string | null>;
  onClose(): void;
  /** Un exemple de nom de calcul. */
  namePlaceholder?: string;
}

const OPERATIONS = [
  { label: '+', text: ' + ' },
  { label: '−', text: ' − ' },
  { label: '×', text: ' × ' },
  { label: '÷', text: ' ÷ ' },
  { label: '(', text: '(' },
  { label: ')', text: ')' },
] as const;

/**
 * La saisie d'un calcul, là où l'on écrit : la formule (données en
 * pastilles, opérations colorées, erreur soulignée), son résultat sur le
 * valeurs d'exemple, son format, son nom.
 */
export function FormulaComposer({
  editing,
  position,
  onSubmit,
  onClose,
  namePlaceholder = 'Nom du calcul',
}: FormulaComposerProps) {
  // Sur un téléphone : une barre au-dessus du clavier, avec les opérations.
  const phone = useIsMobile();
  const catalog = useFormulaCatalog();
  const initial = useMemo(() => splitCalculationSource(editing?.source ?? ''), [editing?.source]);
  const initialFormats = useMemo(() => analyseFormula(catalog, initial.formula, null).formats.map((choice) => choice.format), [catalog, initial.formula]);

  const field = useRef<FormulaFieldHandle>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Ouverte sous le bloc, la saisie peut tomber sous le bas de l'écran : on l'amène en vue.
  useEffect(() => {
    panel.current?.scrollIntoView?.({ block: 'nearest' });
  }, []);
  const nameId = useId();
  const [formula, setFormula] = useState(initial.formula);
  const [word, setWord] = useState<string | null>(null);
  const [browsing, setBrowsing] = useState(false);
  const [chosen, setChosen] = useState<string | null>(
    initial.format !== null && initialFormats.includes(initial.format) ? initial.format : null,
  );
  const [custom, setCustom] = useState(initial.format !== null && !initialFormats.includes(initial.format) ? initial.format : '');
  const [name, setName] = useState(editing?.name ?? '');
  const [refusal, setRefusal] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const format = custom.trim() !== '' ? custom.trim() : chosen;
  const analysis = useMemo(() => analyseFormula(catalog, formula, format), [catalog, formula, format]);
  const suggestions = browsing ? suggestData(catalog, '') : word ? suggestData(catalog, word) : [];
  const canSave =
    !saving && analysis.error === null && analysis.result !== null && name.trim().length >= CALCULATION_NAME_LENGTH.min;
  const title = editing ? 'Modifier la formule' : 'Nouvelle formule';

  const pick = (key: string) => {
    field.current?.insertData(key);
    setBrowsing(false);
  };

  const submit = async () => {
    if (!canSave) return;
    setSaving(true);
    setRefusal(await onSubmit({ name: name.trim(), source: calculationSource(formula, format) }));
    setSaving(false);
  };

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={title}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
      style={phone || !position ? undefined : { top: position.top, left: position.left }}
      className={cn(
        'flex flex-col gap-3 border border-[var(--toolbar-border)] bg-popover p-4 text-popover-foreground shadow-lg',
        phone
          ? 'fixed inset-x-0 bottom-0 z-[70] max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[max(env(safe-area-inset-bottom),1rem)]'
          : 'absolute z-40 w-[min(30rem,100%)] rounded-xl',
      )}
    >
      <p className="text-sm font-medium">{title}</p>

      <div className="flex flex-col gap-1.5">
        <FormulaField
          ref={field}
          initialFormula={initial.formula}
          onEscape={onClose}
          onChange={(change) => {
            setFormula(change.formula);
            setWord(change.word);
            setRefusal(null);
          }}
        />
        {suggestions.length > 0 && (
          <ul
            role="listbox"
            aria-label="Données"
            className="max-h-48 overflow-y-auto rounded-md border border-[var(--toolbar-border)] bg-background py-1"
          >
            {suggestions.map((suggestion) => (
              <li
                key={suggestion.key}
                role="option"
                aria-selected={false}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(suggestion.key)}
                className="flex cursor-pointer items-center justify-between gap-4 px-3 py-1.5 text-sm hover:bg-muted"
              >
                <span data-label>{suggestion.label}</span>
                <span data-value className="tabular-nums text-muted-foreground">
                  {suggestion.value}
                </span>
              </li>
            ))}
          </ul>
        )}
        {analysis.error && (
          <p role="alert" data-formula-error className="text-sm text-destructive">
            {analysis.error.message}
          </p>
        )}
        {analysis.result !== null && (
          <p className="text-sm text-muted-foreground">
            Sur un exemple :{' '}
            <output aria-label="Résultat" className="font-medium tabular-nums text-foreground">
              {analysis.result}
            </output>
          </p>
        )}
      </div>

      {phone && (
        <div role="toolbar" aria-label="Opérations" className="flex flex-wrap gap-1.5">
          {OPERATIONS.map((operation) => (
            <Button
              key={operation.label}
              type="button"
              variant="outline"
              size="sm"
              className="min-w-10 text-base"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => field.current?.insertText(operation.text)}
            >
              {operation.label}
            </Button>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setBrowsing((open) => !open)}
          >
            Donnée
          </Button>
        </div>
      )}

      {analysis.formats.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-muted-foreground">Format du résultat</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <div role="radiogroup" aria-label="Format" className="flex flex-wrap gap-1.5">
              {analysis.formats.map((choice) => {
                const checked = custom.trim() === '' && chosen === choice.format;
                return (
                  <button
                    key={choice.format}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => {
                      setChosen(checked ? null : choice.format);
                      setCustom('');
                    }}
                    className={cn(
                      'flex items-center gap-1.5 rounded-md border px-2 py-1 text-sm transition-colors',
                      checked
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-[var(--toolbar-border)] hover:bg-muted',
                    )}
                  >
                    <span data-format className="font-mono">
                      {choice.format}
                    </span>
                    <span aria-hidden className="opacity-60">
                      →
                    </span>
                    <span data-format-result className="tabular-nums">
                      {choice.result}
                    </span>
                  </button>
                );
              })}
            </div>
            <Input
              aria-label="Autre format"
              placeholder="Autre format"
              value={custom}
              onChange={(event) => setCustom(event.target.value)}
              className="h-8 w-40 font-mono text-sm placeholder:font-sans"
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={nameId}>Nom de la formule</Label>
        <Input
          id={nameId}
          value={name}
          maxLength={CALCULATION_NAME_LENGTH.max}
          placeholder={namePlaceholder}
          onChange={(event) => {
            setName(event.target.value);
            setRefusal(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void submit();
          }}
        />
      </div>

      {refusal && (
        <p role="alert" className="text-sm text-destructive">
          {refusal}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Annuler
        </Button>
        <Button type="button" size="sm" disabled={!canSave} onClick={() => void submit()}>
          {editing ? 'Enregistrer' : 'Enregistrer et insérer'}
        </Button>
      </div>
    </div>
  );
}
