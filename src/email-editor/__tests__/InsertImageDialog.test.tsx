import '@testing-library/jest-dom/vitest';

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { EmailContent } from '../content/EmailContent';
import type { EmailContentBlock } from '../content/EmailContentBlock';

import type { EmailEditorImageUpload } from '../emailEditorFeatures';
import { InsertImageDialog } from '../InsertImageDialog';

/**
 * AC-3, côté interface : la fenêtre n'insère que l'URL renvoyée par l'envoi, et
 * le texte alternatif est obligatoire (Q2).
 *
 * Seul l'envoi est remplacé — c'est la frontière serveur, passée en prop par
 * l'usage. La règle du texte alternatif, elle, est celle du composant et n'est
 * pas simulée.
 */

const UPLOADED_URL = 'https://storage.example.com/newsletters/11111111/abc.png';
const TOO_LARGE = "L'image ne doit pas dépasser 2 Mo.";

function anUpload(result: Awaited<ReturnType<EmailEditorImageUpload['upload']>> = { ok: true, url: UPLOADED_URL }) {
  return {
    upload: vi.fn<EmailEditorImageUpload['upload']>().mockResolvedValue(result),
    maxBytes: 2 * 1024 * 1024,
    tooLargeMessage: TOO_LARGE,
  } satisfies EmailEditorImageUpload;
}

function anImageFile(): File {
  return new File([new Uint8Array(8)], 'photo.png', { type: 'image/png' });
}

describe("Feature: la fenêtre d'insertion d'image exige un texte alternatif (AC-3, Q2)", () => {
  afterEach(() => {
    cleanup();
  });

  describe('Given: la fenêtre ouverte sans texte alternatif', () => {
    describe("When: l'insertion est tentée", () => {
      it('Then: le bouton « Insérer » est désactivé', async () => {
        render(<InsertImageDialog upload={anUpload()} onInsert={vi.fn()} />);
        await userEvent.click(screen.getByRole('button', { name: 'Insérer une image' }));

        expect(screen.getByRole('button', { name: /Insérer$/ })).toBeDisabled();
      });

      it("Then: il s'active dès qu'un texte alternatif est saisi", async () => {
        render(<InsertImageDialog upload={anUpload()} onInsert={vi.fn()} />);
        await userEvent.click(screen.getByRole('button', { name: 'Insérer une image' }));

        await userEvent.type(screen.getByLabelText('Texte alternatif'), 'Un visuel décrit');

        expect(screen.getByRole('button', { name: /Insérer$/ })).toBeEnabled();
      });
    });
  });

  describe('Given: un fichier et un texte alternatif', () => {
    describe("When: l'envoi réussit", () => {
      it("Then: le bloc inséré porte l'URL renvoyée, et jamais un data:", async () => {
        const onInsert = vi.fn();
        render(<InsertImageDialog upload={anUpload()} onInsert={onInsert} />);
        await userEvent.click(screen.getByRole('button', { name: 'Insérer une image' }));

        await userEvent.upload(screen.getByLabelText('Fichier'), anImageFile());
        await userEvent.type(screen.getByLabelText('Texte alternatif'), 'Un visuel décrit');
        await userEvent.click(screen.getByRole('button', { name: /Insérer$/ }));

        await waitFor(() => {
          expect(onInsert).toHaveBeenCalledWith({ src: UPLOADED_URL, alt: 'Un visuel décrit' });
        });

        const inserted = onInsert.mock.calls[0]?.[0] as { src: string };
        expect(inserted.src).not.toMatch(/^data:/);
        expect(inserted.src.startsWith('https://')).toBe(true);
      });

      it("Then: le fichier choisi est celui qui part à l'envoi", async () => {
        const upload = anUpload();
        const file = anImageFile();
        render(<InsertImageDialog upload={upload} onInsert={vi.fn()} />);
        await userEvent.click(screen.getByRole('button', { name: 'Insérer une image' }));

        await userEvent.upload(screen.getByLabelText('Fichier'), file);
        await userEvent.type(screen.getByLabelText('Texte alternatif'), 'Décrit');
        await userEvent.click(screen.getByRole('button', { name: /Insérer$/ }));

        await waitFor(() => {
          expect(upload.upload).toHaveBeenCalledTimes(1);
        });
        expect(upload.upload).toHaveBeenCalledWith(file);
      });
    });

    describe('When: le fichier dépasse la taille maximale', () => {
      it("Then: le message de l'usage s'affiche, et rien ne part", async () => {
        const upload = { ...anUpload(), maxBytes: 4 };
        render(<InsertImageDialog upload={upload} onInsert={vi.fn()} />);
        await userEvent.click(screen.getByRole('button', { name: 'Insérer une image' }));

        await userEvent.upload(screen.getByLabelText('Fichier'), anImageFile());
        await userEvent.type(screen.getByLabelText('Texte alternatif'), 'Décrit');
        await userEvent.click(screen.getByRole('button', { name: /Insérer$/ }));

        expect(await screen.findByText(TOO_LARGE)).toBeInTheDocument();
        expect(upload.upload).not.toHaveBeenCalled();
      });
    });

    describe("When: l'envoi refuse", () => {
      it("Then: le refus s'affiche et aucun bloc n'est inséré", async () => {
        const onInsert = vi.fn();
        render(
          <InsertImageDialog upload={anUpload({ ok: false, error: 'Formats acceptés : PNG, JPEG, WebP et GIF.' })} onInsert={onInsert} />
        );
        await userEvent.click(screen.getByRole('button', { name: 'Insérer une image' }));

        await userEvent.upload(screen.getByLabelText('Fichier'), anImageFile());
        await userEvent.type(screen.getByLabelText('Texte alternatif'), 'Décrit');
        await userEvent.click(screen.getByRole('button', { name: /Insérer$/ }));

        expect(await screen.findByText('Formats acceptés : PNG, JPEG, WebP et GIF.')).toBeInTheDocument();
        expect(onInsert).not.toHaveBeenCalled();
      });
    });
  });

  describe("Given: une image sélectionnée sans texte alternatif (Q2 × Q3)", () => {
    describe('When: la fenêtre est ouverte', () => {
      it("Then: elle modifie le texte alternatif au lieu d'insérer une image", async () => {
        const onAltTextChange = vi.fn();
        const upload = anUpload();
        render(
          <InsertImageDialog
            upload={upload}
            onInsert={vi.fn()}
            editingAltText=""
            onAltTextChange={onAltTextChange}
          />
        );

        await userEvent.click(screen.getByRole('button', { name: 'Modifier le texte alternatif' }));
        // Pas de champ fichier : on ne remplace pas l'image, on la décrit.
        expect(screen.queryByLabelText('Fichier')).toBeNull();

        await userEvent.type(screen.getByLabelText('Texte alternatif'), 'Une description rattrapée');
        await userEvent.click(screen.getByRole('button', { name: /Enregistrer/ }));

        expect(onAltTextChange).toHaveBeenCalledWith('Une description rattrapée');
        expect(upload.upload).not.toHaveBeenCalled();
      });

      it('Then: la fenêtre est préremplie du texte alternatif existant', async () => {
        render(
          <InsertImageDialog
            upload={anUpload()}
            onInsert={vi.fn()}
            editingAltText="Description actuelle"
            onAltTextChange={vi.fn()}
          />
        );

        await userEvent.click(screen.getByRole('button', { name: 'Modifier le texte alternatif' }));

        expect(screen.getByLabelText('Texte alternatif')).toHaveValue('Description actuelle');
      });
    });
  });
});

describe('Feature: une image collée depuis un site externe est conservée (Q3)', () => {
  describe("Given: un bloc image dont la source est une URL https étrangère", () => {
    describe('When: le contenu est normalisé', () => {
      it("Then: le bloc est conservé — AC-3 porte sur le chemin d'insertion, pas sur le collage", () => {
        // Le préfixe du stockage OVH n'est pas une condition de validité du bloc
        // image : seul le protocole compte. AC-3 couvre la fenêtre d'insertion,
        // qui téléverse et n'insère que l'URL publique renvoyée ; une image
        // collée est un cas distinct, explicitement conservé par décision de Q3.
        const doc = {
          type: 'doc',
          content: [
            {
              type: 'emailImage',
              attrs: { src: 'https://exemple-externe.fr/photo.jpg', alt: 'Venue d’ailleurs' },
            },
          ],
        };

        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'image', src: 'https://exemple-externe.fr/photo.jpg', alt: 'Venue d’ailleurs' },
        ]);
      });
    });
  });
});
