import { describe, it, expect } from 'vitest';

import type { EmailContentBlock } from '../EmailContentBlock';
import { EmailContent, type EmailContentPolicy } from '../EmailContent';

/** Relit une forme persistée que le test sait conforme. */
function readBlocks(value: unknown, policy?: EmailContentPolicy): EmailContent {
  const content = EmailContent.fromBlocks(value, policy);

  if (content === null) {
    throw new Error('Forme persistée refusée');
  }

  return content;
}

/** Raccourci : un nœud de texte TipTap portant les marques données. */
function text(value: string, marks?: { type: string; attrs?: Record<string, string> }[]) {
  return marks === undefined ? { type: 'text', text: value } : { type: 'text', text: value, marks };
}

describe("Feature: Contenu d'un e-mail rédigé dans l'éditeur", () => {
  describe("Given: un document TipTap portant des nœuds et des marques hors des blocs de l’e-mail", () => {
    describe('When: il est normalisé', () => {
      it('Then: chaque nœud est ramené aux blocs de l’e-mail ou retiré, bloc par bloc', () => {
        const doc = {
          type: 'doc',
          content: [
            { type: 'heading', attrs: { level: 1 }, content: [text('Un titre de niveau 1')] },
            {
              type: 'table',
              content: [
                {
                  type: 'tableRow',
                  content: [
                    { type: 'tableCell', content: [{ type: 'paragraph', content: [text('Cellule A')] }] },
                    { type: 'tableCell', content: [{ type: 'paragraph', content: [text('Cellule B')] }] },
                  ],
                },
              ],
            },
            {
              type: 'bulletList',
              content: [
                { type: 'listItem', content: [{ type: 'paragraph', content: [text('Premier point')] }] },
                { type: 'listItem', content: [{ type: 'paragraph', content: [text('Second point')] }] },
              ],
            },
            {
              type: 'paragraph',
              content: [
                text('Coloré', [{ type: 'textStyle', attrs: { color: 'red' } }]),
                text(' et en police', [{ type: 'fontFamily', attrs: { fontFamily: 'Comic Sans' } }]),
              ],
            },
            { type: 'blockquote', content: [{ type: 'paragraph', content: [text('Une citation')] }] },
            { type: 'horizontalRule' },
            { type: 'emailImage', attrs: { src: 'data:image/png;base64,AAAA', alt: 'Base 64' } },
            { type: 'emailImage', attrs: { src: 'https://cdn.example.com/a.png', alt: 'Un visuel' } },
            {
              type: 'paragraph',
              content: [
                text('non sécurisé', [{ type: 'link', attrs: { href: 'http://exemple.fr' } }]),
                text(' messagerie', [{ type: 'link', attrs: { href: 'mailto:a@b.fr' } }]),
                text(' sécurisé', [{ type: 'link', attrs: { href: 'https://example.com' } }]),
              ],
            },
          ],
        };

        const blocks = EmailContent.fromTiptapDocument(doc).blocks;

        expect(blocks).toEqual<EmailContentBlock[]>([
          // Un titre garde son rang de titre, quel que soit son niveau.
          { type: 'heading', content: [{ text: 'Un titre de niveau 1' }] },
          // Un tableau est ramené : une cellule porteuse de texte par paragraphe.
          { type: 'paragraph', content: [{ text: 'Cellule A' }] },
          { type: 'paragraph', content: [{ text: 'Cellule B' }] },
          // Une liste à puces reste une liste.
          { type: 'list', ordered: false, items: [[{ text: 'Premier point' }], [{ text: 'Second point' }]] },
          // Couleur et police sont retirées, les segments fusionnent.
          { type: 'paragraph', content: [{ text: 'Coloré et en police' }] },
          { type: 'paragraph', content: [{ text: 'Une citation' }] },
          // `horizontalRule` n'a pas de texte : il disparaît.
          // L'image en base64 part avec son bloc, l'image https reste.
          { type: 'image', src: 'https://cdn.example.com/a.png', alt: 'Un visuel' },
          // `http:` et `mailto:` perdent leur marque et gardent leur texte.
          {
            type: 'paragraph',
            content: [
              { text: 'non sécurisé messagerie' },
              { text: ' sécurisé', href: 'https://example.com' },
            ],
          },
        ]);
      });

      it('Then: un bloc de code devient un paragraphe et un bloc vide est retiré', () => {
        const doc = {
          type: 'doc',
          content: [
            { type: 'codeBlock', content: [text('const x = 1;')] },
            { type: 'paragraph', content: [text('   ')] },
            { type: 'paragraph' },
          ],
        };

        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'const x = 1;' }] },
        ]);
      });

      it("Then: un bouton vide, fait d'espaces ou dont la cible n'est pas en https est retiré", () => {
        const doc = {
          type: 'doc',
          content: [
            { type: 'emailButton', attrs: { href: 'https://example.com' } },
            { type: 'emailButton', attrs: { href: 'https://example.com' }, content: [text('   ')] },
            { type: 'emailButton', attrs: { href: 'http://example.com' }, content: [text('Voir')] },
            { type: 'emailButton', attrs: { href: 'javascript:alert(1)' }, content: [text('Voir')] },
            { type: 'emailButton', attrs: { href: 'https://example.com' }, content: [text('  Découvrir  ')] },
          ],
        };

        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'button', label: 'Découvrir', href: 'https://example.com' },
        ]);
      });

      it('Then: un retour à la ligne forcé devient un saut de ligne dans le texte du segment', () => {
        const doc = {
          type: 'doc',
          content: [
            { type: 'paragraph', content: [text('Première ligne'), { type: 'hardBreak' }, text('Seconde ligne')] },
          ],
        };

        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'Première ligne\nSeconde ligne' }] },
        ]);
      });

      it("Then: une image collée depuis un site externe est conservée telle quelle (Q3)", () => {
        const doc = {
          type: 'doc',
          content: [{ type: 'emailImage', attrs: { src: 'https://exemple-externe.fr/photo.jpg' } }],
        };

        // Le préfixe du stockage OVH n'est pas une condition de validité : seul
        // le protocole compte. Sans attribut `alt`, le bloc porte une chaîne vide.
        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'image', src: 'https://exemple-externe.fr/photo.jpg', alt: '' },
        ]);
      });
    });
  });

  describe('Given: un contenu portant les quatre blocs et les trois marques', () => {
    describe('When: il est reconstruit en document TipTap puis normalisé de nouveau', () => {
      it('Then: les blocs sont identiques — un brouillon se rouvre à l’identique', () => {
        const blocks: EmailContentBlock[] = [
          { type: 'heading', content: [{ text: 'Les nouveautés de septembre' }] },
          {
            type: 'paragraph',
            content: [
              { text: 'Un mot ' },
              { text: 'en gras', bold: true },
              { text: ', un ' },
              { text: 'en italique', italic: true },
              { text: ' et un ' },
              { text: 'lien', href: 'https://example.com/nouveautes' },
              { text: '.' },
            ],
          },
          { type: 'image', src: 'https://cdn.example.com/septembre.png', alt: 'Capture du tableau de bord' },
          { type: 'button', label: 'Découvrir', href: 'https://example.com/nouveautes' },
        ];
        const content = readBlocks(blocks);

        const roundTripped = EmailContent.fromTiptapDocument(content.toTiptapDocument());

        expect(roundTripped.blocks).toEqual(content.blocks);
        expect(roundTripped.blocks).toEqual(blocks);
      });

      it('Then: le document reconstruit ne porte que les quatre nœuds et les trois marques', () => {
        const content = readBlocks([
          { type: 'heading', content: [{ text: 'Titre' }] },
          { type: 'paragraph', content: [{ text: 'Texte', bold: true, italic: true, href: 'https://example.com' }] },
          { type: 'image', src: 'https://cdn.example.com/a.png', alt: 'Visuel' },
          { type: 'button', label: 'Agir', href: 'https://example.com' },
        ]);

        const doc = content.toTiptapDocument();

        expect(doc.type).toBe('doc');
        expect(doc.content.map((node) => node.type)).toEqual([
          'heading',
          'paragraph',
          'emailImage',
          'emailButton',
        ]);
        expect(doc.content[0]?.attrs).toEqual({ level: 2 });
        expect(doc.content[1]?.content?.[0]?.marks?.map((mark) => mark.type)).toEqual([
          'bold',
          'italic',
          'link',
        ]);
        expect(doc.content[2]?.attrs).toEqual({ src: 'https://cdn.example.com/a.png', alt: 'Visuel' });
        expect(doc.content[3]?.attrs).toEqual({ href: 'https://example.com' });
        expect(doc.content[3]?.content).toEqual([{ type: 'text', text: 'Agir' }]);
      });
    });
  });

  describe('Given: un contenu dont la deuxième image n’a pas de texte alternatif', () => {
    describe('When: les images sans texte alternatif sont demandées', () => {
      it('Then: seul le rang 2 est signalé, compté parmi les seules images', () => {
        const content = readBlocks([
          { type: 'image', src: 'https://cdn.example.com/a.png', alt: 'Décrite' },
          { type: 'paragraph', content: [{ text: 'Un paragraphe entre les deux' }] },
          { type: 'image', src: 'https://cdn.example.com/b.png', alt: '' },
          { type: 'image', src: 'https://cdn.example.com/c.png', alt: 'Décrite aussi' },
        ]);

        expect(content.imagesMissingAltText()).toEqual([2]);
      });

      it("Then: un texte alternatif fait d'espaces compte comme absent", () => {
        const content = readBlocks([
          { type: 'image', src: 'https://cdn.example.com/a.png', alt: '   ' },
        ]);

        expect(content.imagesMissingAltText()).toEqual([1]);
      });
    });
  });

  describe('Given: une forme persistée non conforme', () => {
    describe('When: elle est relue', () => {
      it.each([
        ['une valeur qui n’est pas un tableau', { type: 'doc' }],
        ['un type de bloc inconnu', [{ type: 'table', content: [] }]],
        ['un bloc texte sans contenu', [{ type: 'paragraph', content: [] }]],
        ['un segment sans texte', [{ type: 'paragraph', content: [{ bold: true }] }]],
        ['une marque qui ne vaut pas true', [{ type: 'paragraph', content: [{ text: 'a', bold: false }] }]],
        ['un lien hors https', [{ type: 'paragraph', content: [{ text: 'a', href: 'http://x.fr' }] }]],
        ['une clé inattendue dans un segment', [{ type: 'paragraph', content: [{ text: 'a', color: 'red' }] }]],
        ['une image hors https', [{ type: 'image', src: 'data:image/png;base64,AA', alt: 'x' }]],
        ['une image sans texte alternatif déclaré', [{ type: 'image', src: 'https://cdn.example.com/a.png' }]],
        ['un bouton sans libellé', [{ type: 'button', label: '  ', href: 'https://example.com' }]],
      ])('Then: %s est refusée', (_label, value) => {
        expect(EmailContent.fromBlocks(value)).toBeNull();
      });
    });
  });

  describe('Given: un contenu relu depuis la forme persistée', () => {
    describe('When: la copie de ses blocs est modifiée', () => {
      it('Then: le contenu reste intact — la copie est en lecture seule', () => {
        const content = readBlocks([
          { type: 'paragraph', content: [{ text: 'Intact' }] },
        ]);

        const copy = content.blocks;
        const firstBlock = copy[0];

        if (firstBlock?.type === 'paragraph') {
          firstBlock.content[0]!.text = 'Altéré';
        }

        expect(content.blocks).toEqual([{ type: 'paragraph', content: [{ text: 'Intact' }] }]);
      });
    });
  });

  describe('Given: aucun contenu', () => {
    describe('When: un contenu vide est créé', () => {
      it('Then: il ne porte aucun bloc et son document TipTap est vide', () => {
        const content = EmailContent.empty();

        expect(content.isEmpty).toBe(true);
        expect(content.blocks).toEqual([]);
        expect(content.toTiptapDocument()).toEqual({ type: 'doc', content: [] });
      });
    });
  });

  describe('Given: un document portant des variables en pastilles', () => {
    describe('When: il est normalisé', () => {
      it('Then: chaque variable devient `{{clé}}` dans le texte, marques comprises, et une clé mal formée est retirée', () => {
        const doc = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                text('Bonjour '),
                { type: 'emailVariable', attrs: { key: 'firstName' }, marks: [{ type: 'bold' }] },
                text(','),
                { type: 'emailVariable', attrs: { key: 'pas une clé' } },
              ],
            },
          ],
        };

        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          {
            type: 'paragraph',
            content: [{ text: 'Bonjour ' }, { text: '{{firstName}}', bold: true }, { text: ',' }],
          },
        ]);
      });
    });

    describe('When: le contenu est reconstruit avec la liste des variables connues', () => {
      it('Then: une variable connue redevient une pastille, une inconnue reste du texte, et l’aller-retour est exact', () => {
        const blocks: EmailContentBlock[] = [
          {
            type: 'paragraph',
            content: [
              { text: 'Bonjour {{firstName}}, voici {{inconnue}}.\nÀ bientôt' },
              { text: '{{invitationUrl}}', href: '{{invitationUrl}}' },
            ],
          },
        ];
        const policy: EmailContentPolicy = {
          isAllowedHref: (href) => href === '{{invitationUrl}}',
        };
        const content = readBlocks(blocks, policy);

        const doc = content.toTiptapDocument({ variableKeys: ['firstName', 'invitationUrl'] });

        expect(doc.content[0]?.content).toEqual([
          { type: 'text', text: 'Bonjour ' },
          { type: 'emailVariable', attrs: { key: 'firstName' } },
          { type: 'text', text: ', voici {{inconnue}}.' },
          { type: 'hardBreak' },
          { type: 'text', text: 'À bientôt' },
          {
            type: 'emailVariable',
            attrs: { key: 'invitationUrl' },
            marks: [{ type: 'link', attrs: { href: '{{invitationUrl}}' } }],
          },
        ]);
        expect(EmailContent.fromTiptapDocument(doc, policy).blocks).toEqual(blocks);
      });

      it('Then: sans liste de variables, tout reste du texte, comme dans une newsletter', () => {
        const content = readBlocks([{ type: 'paragraph', content: [{ text: 'Bonjour {{firstName}}' }] }]);

        expect(content.toTiptapDocument().content[0]?.content).toEqual([
          { type: 'text', text: 'Bonjour {{firstName}}' },
        ]);
      });
    });
  });

  describe('Given: une règle des liens qui accepte une variable de lien', () => {
    describe('When: un bouton et un lien pointent vers cette variable, un autre vers une variable non prévue', () => {
      it('Then: la variable prévue est gardée, la non prévue est retirée comme une adresse hors https', () => {
        const policy: EmailContentPolicy = {
          isAllowedHref: (href) => href.startsWith('https://') || href === '{{magicLinkUrl}}',
        };
        const doc = {
          type: 'doc',
          content: [
            { type: 'emailButton', attrs: { href: '{{magicLinkUrl}}' }, content: [text('Se connecter')] },
            { type: 'emailButton', attrs: { href: '{{autreLien}}' }, content: [text('Ailleurs')] },
            {
              type: 'paragraph',
              content: [text('le lien', [{ type: 'link', attrs: { href: '{{autreLien}}' } }])],
            },
          ],
        };

        expect(EmailContent.fromTiptapDocument(doc, policy).blocks).toEqual<EmailContentBlock[]>([
          { type: 'button', label: 'Se connecter', href: '{{magicLinkUrl}}' },
          { type: 'paragraph', content: [{ text: 'le lien' }] },
        ]);
        // Sans la règle, seule une adresse https passe : la newsletter ne change pas.
        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'paragraph', content: [{ text: 'le lien' }] },
        ]);
        expect(EmailContent.fromBlocks([{ type: 'button', label: 'Se connecter', href: '{{magicLinkUrl}}' }])).toBeNull();
      });
    });
  });

  describe('Given: un document envoyé par un onglet ouvert avant le renommage des nœuds', () => {
    describe('When: il est normalisé', () => {
      it('Then: son image et son bouton sont gardés, et non retirés sans bruit', () => {
        const doc = {
          type: 'doc',
          content: [
            { type: 'emailingCampaignImage', attrs: { src: 'https://cdn.example.com/a.png', alt: 'Visuel' } },
            { type: 'emailingCampaignButton', attrs: { label: 'Découvrir', href: 'https://example.com' } },
          ],
        };

        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'image', src: 'https://cdn.example.com/a.png', alt: 'Visuel' },
          { type: 'button', label: 'Découvrir', href: 'https://example.com' },
        ]);
      });
    });
  });

  describe('Given: un document envoyé par un onglet ouvert avant que le texte du bouton se tape dans le bouton', () => {
    describe('When: il est normalisé', () => {
      it('Then: le bouton, dont le texte est encore en attribut, est gardé avec ce texte', () => {
        const doc = {
          type: 'doc',
          content: [{ type: 'emailButton', attrs: { label: '  Se connecter ', href: 'https://example.com' } }],
        };

        expect(EmailContent.fromTiptapDocument(doc).blocks).toEqual<EmailContentBlock[]>([
          { type: 'button', label: 'Se connecter', href: 'https://example.com' },
        ]);
      });
    });
  });
});
