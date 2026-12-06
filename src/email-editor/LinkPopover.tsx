'use client';

import * as React from 'react';
import {
  FLOATING_TOOLBAR_MENU_OFFSET,
  BlockToolbarButton,
  Button,
  FormError,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../index';
import { Check, Link, Unlink } from '../icons';
import { EMAIL_URL_PREFIX } from './content/EmailContentBlock';
import type { Editor } from '@tiptap/core';

import type { EmailEditorVariable } from './emailEditorFeatures';
import { LinkTargetField, linkTargetError } from './LinkTargetField';

export interface LinkPopoverProps {
  /** `null` tant que l'éditeur n'est pas monté. */
  editor: Editor | null;
  /** Adresses du modèle proposées en plus d'une adresse `https`. Vide : `https` seul. */
  linkVariables: readonly EmailEditorVariable[];
}

/**
 * Saisie de l'adresse d'un lien.
 *
 * Une adresse qui ne commence pas par `https://` est refusée **dans la fenêtre**,
 * avec un message, et la marque n'est pas posée : `mailto:` est refusé comme le
 * reste (Q1). Un modèle peut en plus pointer vers l'une de ses variables de
 * lien. Une seule règle, la même que celle de la normalisation.
 */
export function LinkPopover({ editor, linkVariables }: LinkPopoverProps) {
  const [open, setOpen] = React.useState(false);
  const [href, setHref] = React.useState(EMAIL_URL_PREFIX);
  const [error, setError] = React.useState<string | null>(null);

  function handleOpenChange(next: boolean) {
    setOpen(next);

    if (next) {
      // La fenêtre s'ouvre préremplie de l'adresse du lien sous le curseur, pour
      // que la modifier ne demande pas de la retaper.
      const current = editor?.getAttributes('link').href;
      setHref(typeof current === 'string' && current.length > 0 ? current : EMAIL_URL_PREFIX);
      setError(null);
      return;
    }

    setHref(EMAIL_URL_PREFIX);
    setError(null);
  }

  function handleApply() {
    const targetError = linkTargetError(href, { allowHttps: true, linkVariables });
    if (targetError !== null) {
      setError(targetError);
      return;
    }

    editor?.chain().focus().extendMarkRange('link').setLink({ href }).run();
    handleOpenChange(false);
  }

  function handleRemove() {
    editor?.chain().focus().extendMarkRange('link').unsetLink().run();
    handleOpenChange(false);
  }

  const isLinkActive = editor?.isActive('link') ?? false;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        {/* Enfoncé quand le curseur est dans un lien : le lien est une marque
            comme le gras, et la barre reflète la position du curseur. L'état
            est piloté par le document ; c'est la fenêtre qui porte
            l'interaction. */}
        <BlockToolbarButton label="Lien" icon={Link} pressed={isLinkActive} />
      </PopoverTrigger>
      {/* La fenêtre prend la largeur de sa rangée de boutons, au moins 20rem :
          une largeur fixe ferait déborder les champs dès que les boutons grandissent. */}
      <PopoverContent sideOffset={FLOATING_TOOLBAR_MENU_OFFSET} className="grid w-max min-w-80 gap-3 border-toolbar-border">
        <LinkTargetField
          label="Adresse du lien"
          value={href}
          onChange={setHref}
          invalid={error !== null}
          allowHttps
          linkVariables={linkVariables}
        />
        <FormError errors={error === null ? undefined : [error]} />
        <div className="flex items-center justify-between gap-2">
          <Button type="button" size="sm" variant="ghost" onClick={handleRemove}>
            <Unlink className="size-4" />
            Retirer
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" variant="link" onClick={() => handleOpenChange(false)}>
              Annuler
            </Button>
            <Button type="button" size="sm" onClick={handleApply}>
              <Check className="size-4 opacity-50" />
              Appliquer
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
