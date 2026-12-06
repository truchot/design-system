'use client';

import * as React from 'react';
import {
  FLOATING_TOOLBAR_MENU_OFFSET,
  BlockToolbarButton,
  Button,
  Field,
  FieldLabel,
  FormError,
  Input,
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from '../index';
import { Check, Pencil } from '../icons';
import { EMAIL_URL_PREFIX, emailVariablePlaceholder } from './content';

import type { EmailEditorVariable } from './emailEditorFeatures';
import { LinkTargetField, linkTargetError, type LinkTargetRules } from './LinkTargetField';

/**
 * Cibles permises d'un bouton : une adresse `https` saisie librement, ou l'une
 * des variables de lien du modèle et rien d'autre.
 */
export type ButtonTargets = 'https' | readonly EmailEditorVariable[];

export interface MakeButtonPopoverProps {
  targets: ButtonTargets;
  /** Ouverte par le choix « Bouton » du sélecteur de bloc. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Texte du bloc changé en bouton, proposé comme texte du bouton. */
  initialLabel: string;
  /** Change le bloc en bouton. N'est appelé qu'avec un texte et une cible acceptés. */
  onMake: (params: { label: string; href: string }) => void;
  /** Élément auquel la fenêtre s'accroche : le sélecteur de bloc. */
  children: React.ReactNode;
}

export interface ButtonLinkPopoverProps {
  targets: ButtonTargets;
  /** Cible du bouton sous le curseur, préremplie. */
  href: string;
  /** Remplace la cible du bouton sous le curseur. */
  onHrefChange: (href: string) => void;
}

/**
 * Fenêtre qui fait d'un bloc un bouton, ouverte depuis le sélecteur de bloc à
 * la manière de l'éditeur de WordPress : le texte du bloc est repris, et la
 * cible est demandée **avant** que le bloc change. Un bouton n'est donc jamais
 * posé sans lien — la normalisation le retirerait à l'enregistrement — et
 * renoncer laisse le bloc tel quel.
 */
export function MakeButtonPopover({ targets, open, onOpenChange, initialLabel, onMake, children }: MakeButtonPopoverProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverAnchor asChild>{children}</PopoverAnchor>
      {open && (
        <ButtonForm
          targets={targets}
          initialLabel={initialLabel}
          initialHref={defaultHref(targets)}
          keepOpenOnFocusOutside
          onCancel={() => onOpenChange(false)}
          onSubmit={({ label, href }) => {
            onMake({ label, href });
            onOpenChange(false);
          }}
        />
      )}
    </Popover>
  );
}

/**
 * Lien d'un bouton déjà posé. Son texte se tape dans le bouton ; sa cible, qui
 * ne se voit pas dans le texte, se modifie ici.
 */
export function ButtonLinkPopover({ targets, href, onHrefChange }: ButtonLinkPopoverProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <BlockToolbarButton label="Modifier le lien du bouton" icon={Pencil} />
      </PopoverTrigger>
      {open && (
        <ButtonForm
          targets={targets}
          initialHref={href}
          onCancel={() => setOpen(false)}
          onSubmit={(result) => {
            onHrefChange(result.href);
            setOpen(false);
          }}
        />
      )}
    </Popover>
  );
}

function defaultHref(targets: ButtonTargets): string {
  return targets === 'https' || targets[0] === undefined ? EMAIL_URL_PREFIX : emailVariablePlaceholder(targets[0].key);
}

/**
 * Texte et cible d'un bouton, ou sa seule cible quand `initialLabel` est
 * absent. Une cible hors de celles permises est refusée, comme pour le lien.
 */
function ButtonForm({
  targets,
  initialLabel,
  initialHref,
  keepOpenOnFocusOutside = false,
  onCancel,
  onSubmit,
}: {
  targets: ButtonTargets;
  initialLabel?: string;
  initialHref: string;
  /**
   * Ouverte depuis un menu : sur écran tactile, le toucher qui choisit
   * « Bouton » rend ensuite le focus à l'éditeur (dans son cadre), ce qui
   * refermerait aussitôt la fenêtre. Elle se ferme alors par Annuler, Échap ou
   * un clic hors d'elle, pas par une perte de focus.
   */
  keepOpenOnFocusOutside?: boolean;
  onCancel: () => void;
  onSubmit: (params: { label: string; href: string }) => void;
}) {
  const asksLabel = initialLabel !== undefined;
  const labelId = React.useId();
  const rules: LinkTargetRules =
    targets === 'https' ? { allowHttps: true, linkVariables: [] } : { allowHttps: false, linkVariables: targets };
  const [label, setLabel] = React.useState(initialLabel ?? '');
  const [href, setHref] = React.useState(initialHref);
  const [error, setError] = React.useState<string | null>(null);

  function handleSubmit() {
    const trimmedLabel = label.trim();

    if (asksLabel && trimmedLabel.length === 0) {
      setError('Indiquez le texte du bouton.');
      return;
    }

    const targetError = linkTargetError(href, rules);
    if (targetError !== null) {
      setError(targetError);
      return;
    }

    onSubmit({ label: trimmedLabel, href });
  }

  return (
    <PopoverContent
      sideOffset={FLOATING_TOOLBAR_MENU_OFFSET}
      align="start"
      className="grid w-80 max-w-[calc(100vw-2rem)] gap-3 border-toolbar-border"
      onFocusOutside={keepOpenOnFocusOutside ? (event) => event.preventDefault() : undefined}
    >
      {asksLabel && (
        <Field data-invalid={error !== null}>
          <FieldLabel htmlFor={labelId}>Texte du bouton</FieldLabel>
          <Input id={labelId} value={label} onChange={(event) => setLabel(event.target.value)} aria-invalid={error !== null} />
        </Field>
      )}
      <LinkTargetField label="Lien" value={href} onChange={setHref} invalid={error !== null} {...rules} />
      <FormError errors={error === null ? undefined : [error]} />
      <div className="flex items-center justify-end gap-2">
        <Button type="button" size="sm" variant="link" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="button" size="sm" onClick={handleSubmit}>
          <Check className="size-4 opacity-50" />
          {asksLabel ? 'Créer le bouton' : 'Enregistrer'}
        </Button>
      </div>
    </PopoverContent>
  );
}
