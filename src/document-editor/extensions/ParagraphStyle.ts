import Paragraph from '@tiptap/extension-paragraph';

/**
 * Available paragraph styles derived from the PDFTheme.
 * - `null` (default): body text
 * - `lead`: larger muted text (12pt/16px) for subtitles, legal references
 * - `small`: smaller muted text (9pt/12px) for annotations, fine print
 * - `mono`: fixed-width text, like a typewriter (hours, delivery mode…)
 */
export type ParagraphStyleName = 'lead' | 'small' | 'mono' | null;

export const PARAGRAPH_STYLES = [
  { value: null, label: 'Normal' },
  { value: 'lead', label: 'Accroche' },
  { value: 'small', label: 'Petit texte' },
  { value: 'mono', label: 'Chasse fixe' },
] as const;

/**
 * StyledParagraph — extends the default Paragraph with a `textStyle` attribute.
 * Renders as `<p data-text-style="lead">` etc. CSS in DocumentEditor handles the visual.
 */
export const StyledParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      textStyle: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-text-style') || null,
        renderHTML: (attributes: Record<string, unknown>) => {
          if (!attributes.textStyle) return {};
          return { 'data-text-style': attributes.textStyle };
        },
      },
    };
  },
});
