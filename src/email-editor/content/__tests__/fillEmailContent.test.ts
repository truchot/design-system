import { describe, expect, it } from 'vitest';

import type { EmailContentBlock } from '../EmailContentBlock';
import { fillEmailContent } from '../fillEmailContent';

const values: Record<string, string> = { prenom: 'Jeanne', plan: 'https://maps.example.org/?q=Lyon', vide: '' };
const fill = (text: string) => text.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => values[key] ?? '');

describe('Remplir les variables d’un contenu en blocs', () => {
  it('Given un texte mis en forme, Then chaque segment est rempli et garde sa mise en forme', () => {
    const blocks: EmailContentBlock[] = [
      { type: 'paragraph', content: [{ text: 'Bonjour {{prenom}}, ' }, { text: 'à demain', bold: true }] },
    ];

    expect(fillEmailContent(blocks, fill)).toEqual([
      { type: 'paragraph', content: [{ text: 'Bonjour Jeanne, ' }, { text: 'à demain', bold: true }] },
    ]);
  });

  it('Given un bouton et un lien vers une variable, Then leurs cibles sont remplies', () => {
    const blocks: EmailContentBlock[] = [
      { type: 'paragraph', content: [{ text: 'le plan', href: '{{plan}}' }] },
      { type: 'button', label: 'Plan d’accès', href: '{{plan}}' },
    ];

    expect(fillEmailContent(blocks, fill)).toEqual([
      { type: 'paragraph', content: [{ text: 'le plan', href: 'https://maps.example.org/?q=Lyon' }] },
      { type: 'button', label: 'Plan d’accès', href: 'https://maps.example.org/?q=Lyon' },
    ]);
  });

  it('Given une variable vide, Then ce qu’elle laisse sans objet disparaît : paragraphe, bouton, cible de lien', () => {
    const blocks: EmailContentBlock[] = [
      { type: 'paragraph', content: [{ text: '{{vide}}' }] },
      { type: 'button', label: 'Contact', href: '{{vide}}' },
      { type: 'paragraph', content: [{ text: 'Écrivez-nous', href: '{{vide}}' }] },
    ];

    expect(fillEmailContent(blocks, fill)).toEqual([{ type: 'paragraph', content: [{ text: 'Écrivez-nous' }] }]);
  });
});
