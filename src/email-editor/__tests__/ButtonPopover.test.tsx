import '@testing-library/jest-dom/vitest';

import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { EmailEditorVariable } from '../emailEditorFeatures';
import { ButtonLinkPopover, MakeButtonPopover } from '../ButtonPopover';

/**
 * Le lien d'un bouton déjà posé se modifie dans sa fenêtre : son texte se tape
 * dans le bouton, mais sa cible ne se voit pas dans le texte.
 *
 * La fenêtre est testée seule, par ses props : la barre lui passe la cible du
 * bouton sous le curseur et reçoit la nouvelle. Les règles de cible, elles,
 * sont celles du composant, et ne sont pas simulées.
 */

const MAGIC_LINK: EmailEditorVariable = { key: 'magicLinkUrl', label: 'Lien de connexion', isLink: true };
const INVITATION_LINK: EmailEditorVariable = { key: 'invitationUrl', label: "Lien d'invitation", isLink: true };

describe("Feature: modifier le lien d'un bouton déjà posé", () => {
  afterEach(() => {
    cleanup();
  });

  describe('Given: le curseur dans un bouton de campagne, vers une adresse https', () => {
    const editingHref = 'https://example.com';

    describe('When: la fenêtre est ouverte', () => {
      it('Then: elle ne demande que le lien, prérempli, et enregistre', async () => {
        render(<ButtonLinkPopover targets="https" href={editingHref} onHrefChange={vi.fn()} />);
        await userEvent.click(screen.getByRole('button', { name: 'Modifier le lien du bouton' }));

        expect(screen.getByLabelText('Lien')).toHaveValue('https://example.com');
        expect(screen.queryByLabelText('Texte du bouton')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Enregistrer$/ })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Créer le bouton$/ })).not.toBeInTheDocument();
      });
    });

    describe('When: l’adresse est changée puis enregistrée', () => {
      it('Then: le bouton reçoit la nouvelle adresse', async () => {
        const onHrefChange = vi.fn();
        render(
          <ButtonLinkPopover targets="https" href={editingHref} onHrefChange={onHrefChange} />
        );
        await userEvent.click(screen.getByRole('button', { name: 'Modifier le lien du bouton' }));

        await userEvent.clear(screen.getByLabelText('Lien'));
        await userEvent.type(screen.getByLabelText('Lien'), 'https://example.com/nouveautes');
        await userEvent.click(screen.getByRole('button', { name: /Enregistrer$/ }));

        expect(onHrefChange).toHaveBeenCalledWith('https://example.com/nouveautes');
      });
    });

    describe('When: une adresse hors https est enregistrée', () => {
      it('Then: le refus s’affiche dans la fenêtre, et le bouton garde sa cible', async () => {
        const onHrefChange = vi.fn();
        render(
          <ButtonLinkPopover targets="https" href={editingHref} onHrefChange={onHrefChange} />
        );
        await userEvent.click(screen.getByRole('button', { name: 'Modifier le lien du bouton' }));

        await userEvent.clear(screen.getByLabelText('Lien'));
        await userEvent.type(screen.getByLabelText('Lien'), 'http://example.com');
        await userEvent.click(screen.getByRole('button', { name: /Enregistrer$/ }));

        expect(screen.getByText('Le lien doit commencer par https://.')).toBeInTheDocument();
        expect(onHrefChange).not.toHaveBeenCalled();
      });
    });
  });

  describe("Given: le curseur dans un bouton de modèle, vers l'une de ses variables de lien", () => {
    describe('When: la fenêtre est ouverte puis enregistrée', () => {
      it('Then: elle montrait la variable du bouton, et le bouton la garde pour cible', async () => {
        const onHrefChange = vi.fn();
        render(
          <ButtonLinkPopover
            targets={[INVITATION_LINK, MAGIC_LINK]}
            href="{{magicLinkUrl}}"
            onHrefChange={onHrefChange}
          />
        );
        await userEvent.click(screen.getByRole('button', { name: 'Modifier le lien du bouton' }));

        // La cible n'est pas la première variable proposée : un préremplissage
        // oublié afficherait « Lien d'invitation ».
        expect(screen.getByRole('combobox', { name: 'Lien' })).toHaveTextContent('Lien de connexion');

        await userEvent.click(screen.getByRole('button', { name: /Enregistrer$/ }));

        expect(onHrefChange).toHaveBeenCalledWith('{{magicLinkUrl}}');
      });
    });
  });

  describe('Given: « Bouton » choisi dans le sélecteur, sur un paragraphe', () => {
    describe('When: le texte repris est gardé et un lien donné', () => {
      it('Then: la fenêtre propose le texte du bloc, et le bloc devient ce bouton', async () => {
        const onMake = vi.fn();
        const onOpenChange = vi.fn();
        render(
          <MakeButtonPopover targets="https" open onOpenChange={onOpenChange} initialLabel="Découvrir" onMake={onMake}>
            <span>Sélecteur</span>
          </MakeButtonPopover>
        );

        expect(screen.getByLabelText('Texte du bouton')).toHaveValue('Découvrir');
        await userEvent.clear(screen.getByLabelText('Lien'));
        await userEvent.type(screen.getByLabelText('Lien'), 'https://example.com');
        await userEvent.click(screen.getByRole('button', { name: /Créer le bouton$/ }));

        expect(onMake).toHaveBeenCalledWith({ label: 'Découvrir', href: 'https://example.com' });
        expect(onOpenChange).toHaveBeenCalledWith(false);
      });
    });

    describe('When: le bloc était vide et aucun texte n’est donné', () => {
      it('Then: la fenêtre demande le texte, et le bloc ne change pas', async () => {
        const onMake = vi.fn();
        render(
          <MakeButtonPopover targets="https" open onOpenChange={vi.fn()} initialLabel="" onMake={onMake}>
            <span>Sélecteur</span>
          </MakeButtonPopover>
        );

        await userEvent.click(screen.getByRole('button', { name: /Créer le bouton$/ }));

        expect(screen.getByText('Indiquez le texte du bouton.')).toBeInTheDocument();
        expect(onMake).not.toHaveBeenCalled();
      });
    });
  });
});
