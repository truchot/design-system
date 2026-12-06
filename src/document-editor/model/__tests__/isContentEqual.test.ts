import { describe, it, expect } from 'vitest';
import { isContentEqual } from '../isContentEqual';
import type { TiptapDocument } from '../TemplateContent';

describe('isContentEqual', () => {
  it('should return true for the same reference', () => {
    // Given
    const doc: TiptapDocument = { type: 'doc', content: [] };

    // When / Then
    expect(isContentEqual(doc, doc)).toBe(true);
  });

  it('should return true when both are null', () => {
    // When / Then
    expect(isContentEqual(null, null)).toBe(true);
  });

  it('should return true when both are undefined', () => {
    // When / Then
    expect(isContentEqual(undefined, undefined)).toBe(true);
  });

  it('should return false when one is null and the other is not', () => {
    // Given
    const doc: TiptapDocument = { type: 'doc', content: [] };

    // When / Then
    expect(isContentEqual(doc, null)).toBe(false);
    expect(isContentEqual(null, doc)).toBe(false);
  });

  it('should return false when one is undefined and the other is not', () => {
    // Given
    const doc: TiptapDocument = { type: 'doc', content: [] };

    // When / Then
    expect(isContentEqual(doc, undefined)).toBe(false);
    expect(isContentEqual(undefined, doc)).toBe(false);
  });

  it('should return false when types differ', () => {
    // Given
    const doc1: TiptapDocument = { type: 'doc', content: [] };
    const doc2 = { type: 'paragraph', content: [] } as unknown as TiptapDocument;

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return true for the same simple document', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(true);
  });

  it('should return false for different text content', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'World' }] }],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return false for different node types', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'paragraph' }],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'heading' }],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return true when attrs are the same', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'heading', attrs: { level: 1 } }],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'heading', attrs: { level: 1 } }],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(true);
  });

  it('should return false when attrs differ', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'heading', attrs: { level: 1 } }],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'heading', attrs: { level: 2 } }],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return false when one has attrs and the other does not', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'heading', attrs: { level: 1 } }],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'heading' }],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return true when marks are the same', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'bold', marks: [{ type: 'bold' }] },
          ],
        },
      ],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'bold', marks: [{ type: 'bold' }] },
          ],
        },
      ],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(true);
  });

  it('should return false when marks differ', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'styled', marks: [{ type: 'bold' }] },
          ],
        },
      ],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'styled', marks: [{ type: 'italic' }] },
          ],
        },
      ],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return false when one has marks and the other does not', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'text', marks: [{ type: 'bold' }] },
          ],
        },
      ],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'text' }],
        },
      ],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should handle nested content equality', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'blockquote',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'nested' },
              ],
            },
          ],
        },
      ],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'blockquote',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'nested' },
              ],
            },
          ],
        },
      ],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(true);
  });

  it('should return false for different array lengths', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'A' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'B' }] },
      ],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'A' }] },
      ],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return true for empty content arrays', () => {
    // Given
    const doc1: TiptapDocument = { type: 'doc', content: [] };
    const doc2: TiptapDocument = { type: 'doc', content: [] };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(true);
  });

  it('should handle marks with attrs equality', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'link',
              marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
            },
          ],
        },
      ],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'link',
              marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
            },
          ],
        },
      ],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(true);
  });

  it('should return false when mark attrs differ', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'link',
              marks: [{ type: 'link', attrs: { href: 'https://a.com' } }],
            },
          ],
        },
      ],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'link',
              marks: [{ type: 'link', attrs: { href: 'https://b.com' } }],
            },
          ],
        },
      ],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(false);
  });

  it('should return true when attrs keys have different order but same values', () => {
    // Given
    const doc1: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'node', attrs: { a: 1, b: 2 } }],
    };
    const doc2: TiptapDocument = {
      type: 'doc',
      content: [{ type: 'node', attrs: { b: 2, a: 1 } }],
    };

    // When / Then
    expect(isContentEqual(doc1, doc2)).toBe(true);
  });
});
