'use client';

import * as React from 'react';
import {
  BlockToolbarButton,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  FormError,
  Input,
} from '../index';
import { Check, Image as ImageIcon, Type } from '../icons';

import type { EmailEditorImageUpload } from './emailEditorFeatures';

export interface InsertImageDialogProps {
  /** Envoi du fichier, fourni par l'usage : l'éditeur n'appelle aucune action serveur. */
  upload: EmailEditorImageUpload;
  /** Insère un bloc image. Absent quand l'éditeur n'est pas encore monté. */
  onInsert: ((params: { src: string; alt: string }) => void) | undefined;
  /**
   * Texte alternatif de l'image sélectionnée. Quand il est fourni, la fenêtre
   * **modifie** ce texte au lieu d'insérer une image : c'est ce qui rend le refus
   * d'enregistrement rattrapable pour une image collée (Q2 × Q3).
   */
  editingAltText?: string;
  /** Remplace le texte alternatif de l'image sélectionnée. */
  onAltTextChange?: (alt: string) => void;
}

/**
 * Insertion d'une image, ou modification de son texte alternatif.
 *
 * Le texte alternatif est **obligatoire** (Q2) : « Insérer » reste désactivé tant
 * qu'il est vide. C'est la même exigence que celle qui bloque l'enregistrement,
 * posée au plus tôt pour qu'on ne la découvre pas au moment d'enregistrer.
 *
 * Au succès, le bloc porte l'URL publique renvoyée par l'envoi — jamais un
 * `data:`, que la normalisation retirerait.
 */
export function InsertImageDialog({
  upload,
  onInsert,
  editingAltText,
  onAltTextChange,
}: InsertImageDialogProps) {
  const isEditingAltText = editingAltText !== undefined;
  const fileId = React.useId();
  const altId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [alt, setAlt] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  function handleOpenChange(next: boolean) {
    setOpen(next);

    if (next) {
      setFile(null);
      setAlt(editingAltText ?? '');
      setError(null);
      return;
    }

    setFile(null);
    setAlt('');
    setError(null);
  }

  async function handleSubmit() {
    const trimmedAlt = alt.trim();

    if (trimmedAlt.length === 0) {
      return;
    }

    if (isEditingAltText) {
      onAltTextChange?.(trimmedAlt);
      handleOpenChange(false);
      return;
    }

    if (file === null) {
      setError('Choisissez un fichier image.');
      return;
    }

    // Refus **avant** l'appel : Next impose sa propre limite au corps d'une
    // action serveur et échoue avant notre code, sur une erreur de framework
    // (« Body exceeded 1 MB limit ») qui ne dit rien à l'administrateur. Le
    // serveur revérifie de son côté — un contrôle de navigateur ne protège rien.
    if (file.size > upload.maxBytes) {
      setError(upload.tooLargeMessage);
      return;
    }

    setIsPending(true);
    setError(null);

    const result = await upload.upload(file);
    setIsPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onInsert?.({ src: result.url, alt: trimmedAlt });
    handleOpenChange(false);
  }

  const canSubmit = alt.trim().length > 0 && !isPending;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <BlockToolbarButton
          label={isEditingAltText ? 'Modifier le texte alternatif' : 'Insérer une image'}
          icon={isEditingAltText ? Type : ImageIcon}
        />
      </DialogTrigger>
      <DialogContent>
        <div className="grid gap-4">
          <DialogHeader>
            <DialogTitle>
              {isEditingAltText ? "Texte alternatif de l'image" : 'Insérer une image'}
            </DialogTitle>
            <DialogDescription>
              Le texte alternatif décrit l&apos;image pour les lecteurs qui ne la voient pas. Il est
              obligatoire.
            </DialogDescription>
          </DialogHeader>

          {!isEditingAltText && (
            <Field>
              <FieldLabel htmlFor={fileId}>Fichier</FieldLabel>
              <Input
                id={fileId}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </Field>
          )}

          <Field>
            <FieldLabel htmlFor={altId}>Texte alternatif</FieldLabel>
            <Input id={altId} value={alt} onChange={(event) => setAlt(event.target.value)} />
          </Field>

          <FormError errors={error === null ? undefined : [error]} />

          <DialogFooter>
            <Button type="button" size="sm" variant="link" onClick={() => handleOpenChange(false)}>
              Annuler
            </Button>
            <Button type="button" disabled={!canSubmit} onClick={handleSubmit}>
              <Check className="size-4 opacity-50" />
              {isEditingAltText ? 'Enregistrer' : 'Insérer'}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
