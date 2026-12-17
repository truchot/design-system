import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { DocumentEditor } from '../DocumentEditor';
import { defaultDocumentStyle, type DocumentStyleDTO } from '../model/DocumentStyle';
import { PARAGRAPH_STYLES } from '../extensions/ParagraphStyle';

// Un paragraphe « mono » et une tabulation se montrent comme l'application les
// imprime : la police à chasse fixe et ses mesures, et un taquet à la moitié
// de la largeur utile (deux colonnes), tous deux lus dans le style du document.

const editorCss = (): string =>
  Array.from(document.querySelectorAll('style'))
    .map((element) => element.textContent ?? '')
    .join('\n');

const rule = (css: string, selector: string): string => {
  const start = css.indexOf(selector);
  expect(start, `règle ${selector}`).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('}', start));
};

describe('DocumentEditor — chasse fixe et tabulations', () => {
  afterEach(() => {
    cleanup();
    document.head.querySelectorAll('style').forEach((element) => element.remove());
  });

  it('propose le style de paragraphe « Chasse fixe »', () => {
    expect(PARAGRAPH_STYLES.map((style) => style.label)).toContain('Chasse fixe');
  });

  it('montre un paragraphe « mono » dans la police et aux mesures du style du document', () => {
    const style: DocumentStyleDTO = {
      ...defaultDocumentStyle,
      typography: {
        ...defaultDocumentStyle.typography,
        mono: { fontSize: '11px', lineHeight: 1.75, fontWeight: 400, color: '#111111', marginTop: '30px', marginBottom: '0px', fontFamily: 'Courier' },
      },
    };
    render(<DocumentEditor content={null} onUpdate={() => {}} documentStyle={style} />);

    const mono = rule(editorCss(), 'p[data-text-style="mono"]');
    expect(mono).toContain('font-family: Courier');
    expect(mono).toContain('font-size: 11px');
    expect(mono).toContain('line-height: 1.75');
    expect(mono).toContain('margin-top: 30px');
  });

  it('pose les taquets de tabulation à l’écart que donne le style du document', () => {
    render(
      <DocumentEditor
        content={null}
        onUpdate={() => {}}
        documentStyle={{ ...defaultDocumentStyle, page: { ...defaultDocumentStyle.page, tabStop: '350px' } }}
      />,
    );
    expect(editorCss()).toContain('tab-size: 350px');
  });

  it('par défaut, deux colonnes : un taquet à la moitié de la largeur utile de la page', () => {
    const { maxWidth, paddingX, tabStop } = defaultDocumentStyle.page;
    expect(parseFloat(tabStop ?? '')).toBe((parseFloat(maxWidth) - 2 * parseFloat(paddingX)) / 2);
  });
});

describe('DocumentEditor — image à droite du bloc suivant', () => {
  afterEach(() => {
    cleanup();
    document.head.querySelectorAll('style').forEach((element) => element.remove());
  });

  // La page est une colonne flex : un flottant y serait ignoré et le titre passerait sous l'image.
  it('pose l’image sans hauteur, et le bloc suivant lui laisse la largeur et la hauteur mesurées', () => {
    render(<DocumentEditor content={null} onUpdate={() => {}} />);
    const css = editorCss();
    expect(rule(css, '[data-image-align="right"] {')).toContain('height: 0');
    const beside = rule(css, '[data-image-align="right"] + *');
    expect(beside).toContain('padding-right: var(--image-beside-width');
    expect(beside).toContain('min-height: var(--image-beside-height');
    expect(css).not.toContain('float');
  });
});
