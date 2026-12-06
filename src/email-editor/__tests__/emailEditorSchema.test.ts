import { getSchema } from '@tiptap/core';
import { DOMParser } from '@tiptap/pm/model';
import { describe, expect, it } from 'vitest';

import { EmailContent } from '../content/EmailContent';
import type { EmailContentBlock } from '../content/EmailContentBlock';

import { createEmailEditorExtensions } from '../emailEditorExtensions';
import type { EmailEditorFeatures } from '../emailEditorFeatures';

/**
 * AC-1 : l'éditeur ne propose que les blocs titre, paragraphe, listes, bouton et
 * image, et un contenu collé hors de ces blocs est ramené ou retiré.
 *
 * Le critère est prouvé au niveau du **schéma** et du normalisateur, pas d'un
 * éditeur vivant : ProseMirror a besoin d'un `EditorView` et d'API de sélection
 * que jsdom ne fournit pas de façon fiable. Le collage est donc analysé par le
 * `DOMParser` de ProseMirror — la mécanique exacte du collage, sans la vue.
 */

/** Réglages d'une campagne : images, et boutons vers une adresse `https`. */
const CAMPAIGN_FEATURES: EmailEditorFeatures = {
  buttonTargets: 'https',
  image: {
    upload: () => Promise.resolve({ ok: false, error: 'non utilisé' }),
    maxBytes: 1,
    tooLargeMessage: 'non utilisé',
  },
};

/** Réglages d'un modèle d'e-mail système : variables, aucune image. */
const TEMPLATE_FEATURES: EmailEditorFeatures = {
  buttonTargets: 'link-variables',
  variables: [
    { key: 'firstName', label: 'Prénom' },
    { key: 'magicLinkUrl', label: 'Lien de connexion', isLink: true },
  ],
};

const schema = getSchema(createEmailEditorExtensions(CAMPAIGN_FEATURES));

/** Analyse un fragment HTML comme le ferait un collage, puis normalise. */
function pasteAndNormalize(html: string, target = schema): readonly EmailContentBlock[] {
  const container = document.createElement('div');
  container.innerHTML = html;

  const doc = DOMParser.fromSchema(target).parse(container);

  return EmailContent.fromTiptapDocument(doc.toJSON()).blocks;
}

describe("Feature: le schéma de l'éditeur n'autorise que ses blocs (AC-1)", () => {
  describe('Given: le schéma construit depuis les extensions', () => {
    describe('When: ses nœuds sont énumérés', () => {
      it('Then: il ne connaît que ses blocs (listes comprises), le document, le texte et le retour à la ligne', () => {
        // Ce test doit échouer si une extension supplémentaire est réintroduite
        // dans `StarterKit.configure` : c'est sa seule raison d'être.
        expect(Object.keys(schema.nodes).sort()).toEqual(
          [
            'doc',
            'hardBreak',
            'heading',
            'emailButton',
            'emailImage',
            'paragraph',
            'bulletList',
            'orderedList',
            'listItem',
            'text',
          ].sort()
        );
      });

      it('Then: il ne connaît que les quatre marques gras, italique, barré et lien', () => {
        // Non-régression d'AC-1 : ni couleur, ni police, ni souligné, ni code.
        // Ce test doit échouer si une marque est réactivée. Le **barré** a été
        // ajouté délibérément, pour styliser le texte d'un bloc.
        expect(Object.keys(schema.marks).sort()).toEqual(['bold', 'italic', 'strike', 'link'].sort());
      });

      it('Then: les six niveaux de titre sont reconnus, et tous donnent un seul bloc titre', () => {
        // Les niveaux sont larges à la **lecture** pour qu'un titre collé reste
        // un titre ; c'est le domaine qui les réduit à un unique bloc titre.
        for (const level of [1, 2, 3, 4, 5, 6]) {
          expect(pasteAndNormalize(`<h${level}>Niveau ${level}</h${level}>`)).toEqual<EmailContentBlock[]>([
            { type: 'heading', content: [{ text: `Niveau ${level}` }] },
          ]);
        }
      });
    });
  });

  describe('Given: un collage venant d’un traitement de texte', () => {
    describe('When: il est analysé par le schéma puis normalisé', () => {
      it('Then: un tableau est ramené à des paragraphes', () => {
        expect(
          pasteAndNormalize(
            '<table><tbody><tr><td><p>Cellule A</p></td><td><p>Cellule B</p></td></tr></tbody></table>'
          )
        ).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'Cellule A' }] },
          { type: 'paragraph', content: [{ text: 'Cellule B' }] },
        ]);
      });

      it('Then: une liste à puces reste une liste à puces', () => {
        expect(
          pasteAndNormalize('<ul><li><p>Premier point</p></li><li><p>Second point</p></li></ul>')
        ).toEqual<EmailContentBlock[]>([
          { type: 'list', ordered: false, items: [[{ text: 'Premier point' }], [{ text: 'Second point' }]] },
        ]);
      });

      it('Then: une liste numérotée imbriquée est ramenée à un seul niveau, dans l’ordre', () => {
        expect(
          pasteAndNormalize('<ol><li><p>Un</p><ol><li><p>Un bis</p></li></ol></li><li><p>Deux</p></li></ol>')
        ).toEqual<EmailContentBlock[]>([
          { type: 'list', ordered: true, items: [[{ text: 'Un' }], [{ text: 'Un bis' }], [{ text: 'Deux' }]] },
        ]);
      });

      it('Then: la couleur, la police et le souligné sont retirés, le texte reste', () => {
        expect(
          pasteAndNormalize(
            '<p><span style="color:red">Coloré</span><font face="Comic Sans"> et en police</font>' +
              '<u> souligné</u></p>'
          )
        ).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'Coloré et en police souligné' }] },
        ]);
      });

      it('Then: le barré collé est conservé, désormais qu’il fait partie des marques', () => {
        expect(pasteAndNormalize('<p>Avant<s> barré</s></p>')).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'Avant' }, { text: ' barré', strike: true }] },
        ]);
      });

      it('Then: le gras et l’italique collés sont conservés', () => {
        expect(
          pasteAndNormalize('<p><strong>Gras</strong> puis <em>italique</em></p>')
        ).toEqual<EmailContentBlock[]>([
          {
            type: 'paragraph',
            content: [{ text: 'Gras', bold: true }, { text: ' puis ' }, { text: 'italique', italic: true }],
          },
        ]);
      });

      it('Then: un lien https est conservé, un lien http ou mailto perd sa marque et garde son texte', () => {
        expect(
          pasteAndNormalize(
            '<p><a href="https://example.com">sécurisé</a> <a href="http://x.fr">non sécurisé</a> ' +
              '<a href="mailto:a@b.fr">messagerie</a></p>'
          )
        ).toEqual<EmailContentBlock[]>([
          {
            type: 'paragraph',
            content: [
              { text: 'sécurisé', href: 'https://example.com' },
              { text: ' non sécurisé messagerie' },
            ],
          },
        ]);
      });

      it('Then: un titre de niveau 1 devient un bloc titre', () => {
        expect(pasteAndNormalize('<h1>Un titre collé</h1>')).toEqual<EmailContentBlock[]>([
          { type: 'heading', content: [{ text: 'Un titre collé' }] },
        ]);
      });

      it('Then: une citation est ramenée à un paragraphe', () => {
        expect(pasteAndNormalize('<blockquote><p>Une citation</p></blockquote>')).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'Une citation' }] },
        ]);
      });

      it('Then: une image en base64 est retirée et une image https est conservée', () => {
        expect(
          pasteAndNormalize(
            '<img src="data:image/png;base64,AAAA" alt="Base 64"><img src="https://cdn.example.com/a.png" alt="Un visuel">'
          )
        ).toEqual<EmailContentBlock[]>([
          { type: 'image', src: 'https://cdn.example.com/a.png', alt: 'Un visuel' },
        ]);
      });

      it("Then: un script n'apparaît nulle part", () => {
        const blocks = pasteAndNormalize('<p>Avant</p><script>alert(1)</script><p>Après</p>');

        expect(blocks).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'Avant' }] },
          { type: 'paragraph', content: [{ text: 'Après' }] },
        ]);
        expect(JSON.stringify(blocks)).not.toContain('alert');
      });

      it('Then: un séparateur horizontal disparaît', () => {
        expect(pasteAndNormalize('<hr>')).toEqual<EmailContentBlock[]>([]);
      });
    });
  });

  describe('Given: les quatre blocs reconstruits par le domaine', () => {
    describe('When: le schéma les relit', () => {
      it('Then: chacun est un nœud valide — l’éditeur peut ouvrir le brouillon', () => {
        const content = EmailContent.fromBlocks([
          { type: 'heading', content: [{ text: 'Un titre' }] },
          { type: 'paragraph', content: [{ text: 'Un paragraphe' }] },
          { type: 'image', src: 'https://cdn.example.com/a.png', alt: 'Un visuel' },
          { type: 'button', label: 'Agir', href: 'https://example.com' },
        ]);

        if (content === null) {
          throw new Error('Les quatre blocs doivent être lisibles.');
        }

        const node = schema.nodeFromJSON(content.toTiptapDocument());

        expect(() => node.check()).not.toThrow();
        expect(node.childCount).toBe(4);
      });
    });
  });

  describe("Given: le schéma d'un modèle d'e-mail système, avec variables et sans image", () => {
    const templateSchema = getSchema(createEmailEditorExtensions(TEMPLATE_FEATURES));

    describe('When: ses nœuds sont énumérés', () => {
      it("Then: le nœud variable s'ajoute et le nœud image disparaît", () => {
        expect(Object.keys(templateSchema.nodes).sort()).toEqual(
          ['doc', 'hardBreak', 'heading', 'emailButton', 'emailVariable', 'paragraph', 'bulletList', 'orderedList', 'listItem', 'text'].sort()
        );
      });
    });

    describe('When: une image est collée', () => {
      it("Then: elle est retirée, le schéma n'ayant pas de nœud image", () => {
        expect(
          pasteAndNormalize('<p>Avant</p><img src="https://cdn.example.com/a.png" alt="Un visuel">', templateSchema)
        ).toEqual<EmailContentBlock[]>([{ type: 'paragraph', content: [{ text: 'Avant' }] }]);
      });
    });

    describe('When: un contenu à variables est rouvert puis relu', () => {
      it('Then: la variable redevient une pastille, puis `{{clé}}` dans les blocs', () => {
        const content = EmailContent.fromBlocks([
          { type: 'paragraph', content: [{ text: 'Bonjour {{firstName}},' }] },
        ]);

        if (content === null) {
          throw new Error('Le paragraphe doit être lisible.');
        }

        const node = templateSchema.nodeFromJSON(content.toTiptapDocument({ variableKeys: ['firstName'] }));

        expect(() => node.check()).not.toThrow();
        expect(node.firstChild?.child(1).type.name).toBe('emailVariable');
        expect(EmailContent.fromTiptapDocument(node.toJSON()).blocks).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'Bonjour {{firstName}},' }] },
        ]);
      });
    });
  });
});
