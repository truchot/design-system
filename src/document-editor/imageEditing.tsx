'use client';

import { createContext, forwardRef, useContext } from 'react';
import { toast } from 'sonner';

/** Une variable image : sa clé, son libellé, et l'adresse de son image (`null` : aucune ; `undefined` : pas encore connue). */
export interface ImageVariable {
  key: string;
  label: string;
  url: string | null | undefined;
}

/** Dépose un fichier pour le modèle : son adresse, ou la raison du refus. */
export type UploadImage = (file: File) => Promise<{ url: string } | { refusal: string }>;

/** Remplace l'image d'une variable image (là où la page la garde) : `null` une fois fait, sinon la raison du refus. */
export type ReplaceVariableImage = (key: string, file: File) => Promise<string | null>;

/** Ce que les blocs Image et leur barre d'outils reçoivent de la page, par l'éditeur. */
export interface ImageEditing {
  variables: readonly ImageVariable[];
  uploadImage?: UploadImage;
  replaceVariableImage?: ReplaceVariableImage;
}

export const ImageEditingContext = createContext<ImageEditing>({ variables: [] });

export function useImageEditing(): ImageEditing {
  return useContext(ImageEditingContext);
}

/** Nom accessible du champ de fichier caché derrière « Déposer une image » et « Remplacer l'image ». */
export const IMAGE_FILE_INPUT_LABEL = 'Fichier de l’image';

/** Les formats proposés au dépôt : ceux qu'un PDF sait imprimer, plus le SVG (à convertir côté application). */
const ACCEPTED_IMAGES = 'image/png,image/jpeg,image/svg+xml';

/** Champ de fichier caché : un bouton l'ouvre (`ref.current.click()`), le fichier choisi part dans `onFile`. */
export const ImageFileInput = forwardRef<HTMLInputElement, { onFile: (file: File) => void }>(function ImageFileInput(
  { onFile },
  ref,
) {
  return (
    <input
      ref={ref}
      type="file"
      accept={ACCEPTED_IMAGES}
      aria-label={IMAGE_FILE_INPUT_LABEL}
      className="sr-only"
      tabIndex={-1}
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) onFile(file);
      }}
    />
  );
});

/** Dépose un fichier et rend son adresse ; un refus s'affiche dans une notification et rend `null`. */
export async function uploadWithNotice(upload: UploadImage, file: File): Promise<string | null> {
  const outcome = await upload(file);
  if ('refusal' in outcome) {
    toast.error(outcome.refusal);
    return null;
  }
  return outcome.url;
}

/** Remplace l'image d'une variable ; le résultat (fait ou refusé) s'affiche dans une notification. */
export async function replaceWithNotice(replace: ReplaceVariableImage, variable: ImageVariable, file: File): Promise<void> {
  const refusal = await replace(variable.key, file);
  if (refusal === null) toast.success(`Image remplacée : « ${variable.label} » change sur tous vos documents.`);
  else toast.error(refusal);
}
