import '@testing-library/jest-dom/vitest';

import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LinkPopover } from '../LinkPopover';

/**
 * Q1 : un lien de newsletter n'accepte que `https`. Le refus a lieu **dans la
 * fenêtre**, avec un message, et la marque n'est pas posée — `mailto:` est
 * refusé comme le reste.
 *
 * L'éditeur est remplacé par une doublure : le sujet du test est la règle de la
 * fenêtre, pas ProseMirror, qu'on ne monte jamais sous jsdom.
 */

/** Doublure de la chaîne de commandes de Tiptap, qui note le lien posé ou retiré. */
function editorDouble(currentHref?: string) {
  const setLink = vi.fn(() => ({ run: vi.fn() }));
  const unsetLink = vi.fn(() => ({ run: vi.fn() }));
  const chain = {
    focus: () => chain,
    extendMarkRange: () => chain,
    setLink,
    unsetLink,
  };

  return {
    editor: {
      chain: () => chain,
      getAttributes: () => (currentHref === undefined ? {} : { href: currentHref }),
      // Le déclencheur est un `Toggle` dont l'état reflète le document : il
      // interroge l'éditeur à chaque rendu. Aucun de ces cas ne part d'un lien
      // existant, donc la doublure répond toujours « non ».
      isActive: () => false,
    } as unknown as Parameters<typeof LinkPopover>[0]['editor'],
    setLink,
    unsetLink,
  };
}

async function openPopover() {
  await userEvent.click(screen.getByRole('button', { name: 'Lien' }));
}

describe('Feature: la fenêtre de lien ne laisse passer que https (Q1)', () => {
  afterEach(() => {
    cleanup();
  });

  describe('Given: la fenêtre ouverte sur une sélection', () => {
    describe('When: une adresse https est appliquée', () => {
      it('Then: la marque est posée avec cette adresse', async () => {
        const { editor, setLink } = editorDouble();
        render(<LinkPopover editor={editor} linkVariables={[]} />);
        await openPopover();

        const input = screen.getByLabelText('Adresse du lien');
        await userEvent.clear(input);
        await userEvent.type(input, 'https://example.com/nouveautes');
        await userEvent.click(screen.getByRole('button', { name: /Appliquer/ }));

        expect(setLink).toHaveBeenCalledWith({ href: 'https://example.com/nouveautes' });
      });
    });

    describe("When: une adresse hors https est appliquée", () => {
      it.each([
        ['http', 'http://exemple.fr'],
        ['mailto', 'mailto:contact@example.com'],
        ['javascript', 'javascript:alert(1)'],
        ['sans protocole', 'example.com'],
      ])('Then: %s est refusée dans la fenêtre et la marque n’est pas posée', async (_label, raw) => {
        const { editor, setLink } = editorDouble();
        render(<LinkPopover editor={editor} linkVariables={[]} />);
        await openPopover();

        const input = screen.getByLabelText('Adresse du lien');
        await userEvent.clear(input);
        await userEvent.type(input, raw);
        await userEvent.click(screen.getByRole('button', { name: /Appliquer/ }));

        expect(setLink).not.toHaveBeenCalled();
        expect(screen.getByText('Le lien doit commencer par https://.')).toBeInTheDocument();
      });
    });

    describe('When: le lien est retiré', () => {
      it('Then: la marque est enlevée', async () => {
        const { editor, unsetLink } = editorDouble();
        render(<LinkPopover editor={editor} linkVariables={[]} />);
        await openPopover();

        await userEvent.click(screen.getByRole('button', { name: /Retirer/ }));

        expect(unsetLink).toHaveBeenCalled();
      });
    });
  });

  describe("Given: un éditeur pas encore monté", () => {
    describe('When: la fenêtre est ouverte', () => {
      it('Then: le déclencheur reste utilisable sans rien casser', async () => {
        render(<LinkPopover editor={null} linkVariables={[]} />);

        await openPopover();

        expect(screen.getByLabelText('Adresse du lien')).toHaveValue('https://');
      });
    });
  });
});

describe("Feature: dans un modèle, un lien peut aussi pointer vers une adresse du modèle", () => {
  const LINK_VARIABLES = [{ key: 'magicLinkUrl', label: 'Lien de connexion', isLink: true }] as const;

  afterEach(() => {
    cleanup();
  });

  describe('Given: un lien existant vers la variable de lien', () => {
    describe('When: la fenêtre est ouverte puis appliquée', () => {
      it('Then: la variable est choisie, et le lien garde `{{clé}}` pour cible', async () => {
        const { editor, setLink } = editorDouble('{{magicLinkUrl}}');
        render(<LinkPopover editor={editor} linkVariables={LINK_VARIABLES} />);
        await openPopover();

        expect(screen.getByLabelText('Adresse du lien')).toHaveTextContent('Lien de connexion');
        expect(screen.queryByLabelText('Adresse web')).toBeNull();

        await userEvent.click(screen.getByRole('button', { name: /Appliquer/ }));

        expect(setLink).toHaveBeenCalledWith({ href: '{{magicLinkUrl}}' });
      });
    });
  });

  describe('Given: la fenêtre ouverte sur une adresse web', () => {
    describe("When: une adresse hors https est appliquée", () => {
      it('Then: le refus cite les deux cibles permises', async () => {
        const { editor, setLink } = editorDouble();
        render(<LinkPopover editor={editor} linkVariables={LINK_VARIABLES} />);
        await openPopover();

        const input = screen.getByLabelText('Adresse web');
        await userEvent.clear(input);
        await userEvent.type(input, 'http://exemple.fr');
        await userEvent.click(screen.getByRole('button', { name: /Appliquer/ }));

        expect(setLink).not.toHaveBeenCalled();
        expect(
          screen.getByText('Choisissez une adresse du modèle, ou une adresse qui commence par https://.')
        ).toBeInTheDocument();
      });
    });

    describe('When: une variable inconnue est tapée à la main', () => {
      it("Then: elle est refusée — seules les variables du modèle sont des cibles", async () => {
        const { editor, setLink } = editorDouble();
        render(<LinkPopover editor={editor} linkVariables={LINK_VARIABLES} />);
        await openPopover();

        const input = screen.getByLabelText('Adresse web');
        await userEvent.clear(input);
        // `userEvent.type` lit `{` comme une touche spéciale : on la double.
        await userEvent.type(input, '{{{{inviteUrl}}');
        await userEvent.click(screen.getByRole('button', { name: /Appliquer/ }));

        expect(setLink).not.toHaveBeenCalled();
      });
    });
  });
});
