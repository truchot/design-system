import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet, type EditorView } from '@tiptap/pm/view';
import type { Node as PmNode } from '@tiptap/pm/model';
import {
  FOOTER_GAP_PX,
  PAGE_GAP_PX,
  PAGE_HEIGHT_PX,
  PAGE_INNER_HEIGHT_PX,
  PAGE_MARGIN_PX,
} from '../model/PageGeometry';
import { splitIntoShownPages, type MeasuredBlock, type ShownPage } from './autoPageBreaks';

/**
 * Sauts de page automatiques : une page du modèle qui contient plus
 * qu'une page A4 s'affiche en plusieurs feuilles A4, chacune avec son pied de
 * page et son numéro. Le calcul suit la hauteur mesurée des blocs (voir
 * `splitIntoShownPages`) ; il ne change pas le contenu enregistré : les
 * coupures sont des décorations, seuls les sauts explicites sont des pages.
 *
 * Attributs lus par le style de l'éditeur et par les tests :
 * - `data-page-break="auto"` sur la coupure, posée avant le bloc qui ouvre la feuille ;
 * - `data-page-number="2 / 4"` sur chaque pied de page affiché (et sa copie dans la coupure).
 */

/** Mesure d'une page du modèle à l'écran. */
interface PageLayout {
  pagePosition: number;
  footerPosition: number | null;
  footerHeight: number;
  padding: number;
  capacity: number;
  blockPositions: number[];
  blocks: MeasuredBlock[];
  shown: ShownPage[];
}

interface Layout {
  pages: PageLayout[];
  /** Empreinte de la mise en page : rien ne se redessine tant qu'elle ne change pas. */
  signature: string;
}

interface PaginationState {
  decorations: DecorationSet;
  signature: string;
}

export const autoPaginationKey = new PluginKey<PaginationState>('autoPagination');

const px = (value: number) => `${Math.round(value * 100) / 100}px`;

const LISTS = new Set(['bulletList', 'orderedList']);

const pixels = (value: string) => parseFloat(value) || 0;

/**
 * Une liste se coupe entre deux éléments, comme dans le PDF : chacun de ses
 * éléments compte comme un bloc. Le premier porte la marge et le retrait du
 * haut de la liste, le dernier ceux du bas.
 */
function measureListItems(
  view: EditorView,
  list: PmNode,
  listPosition: number,
  listDom: HTMLElement,
  blocks: MeasuredBlock[],
  blockPositions: number[],
): void {
  const listStyle = getComputedStyle(listDom);
  const top = pixels(listStyle.marginTop) + pixels(listStyle.paddingTop);
  const bottom = pixels(listStyle.marginBottom) + pixels(listStyle.paddingBottom);
  list.forEach((item, offset, index) => {
    const position = listPosition + 1 + offset;
    const dom = view.nodeDOM(position);
    const style = dom instanceof HTMLElement ? getComputedStyle(dom) : null;
    // Avant le premier élément, la coupure se pose avant la liste elle-même.
    blockPositions.push(index === 0 ? listPosition : position);
    blocks.push({
      height: dom instanceof HTMLElement ? dom.getBoundingClientRect().height : 0,
      marginTop: (style ? pixels(style.marginTop) : 0) + (index === 0 ? top : 0),
      marginBottom: (style ? pixels(style.marginBottom) : 0) + (index === list.childCount - 1 ? bottom : 0),
    });
  });
}

function measure(view: EditorView): Layout {
  const pages: PageLayout[] = [];
  view.state.doc.forEach((page, pagePosition) => {
    if (page.type.name !== 'page') return;
    const pageDom = view.nodeDOM(pagePosition);
    const padding =
      pageDom instanceof HTMLElement ? pixels(getComputedStyle(pageDom).paddingTop) || PAGE_MARGIN_PX : PAGE_MARGIN_PX;
    const blocks: MeasuredBlock[] = [];
    const blockPositions: number[] = [];
    let footerPosition: number | null = null;
    let footerHeight = 0;

    page.forEach((child, offset) => {
      const position = pagePosition + 1 + offset;
      const dom = view.nodeDOM(position);
      if (child.type.name === 'pageFooter') {
        footerPosition = position;
        footerHeight = dom instanceof HTMLElement ? dom.getBoundingClientRect().height : 0;
        return;
      }
      if (!(dom instanceof HTMLElement)) {
        blockPositions.push(position);
        blocks.push({ height: 0, marginTop: 0, marginBottom: 0 });
        return;
      }
      if (LISTS.has(child.type.name) && child.childCount > 0) {
        measureListItems(view, child, position, dom, blocks, blockPositions);
        return;
      }
      const style = getComputedStyle(dom);
      blockPositions.push(position);
      blocks.push({
        height: dom.getBoundingClientRect().height,
        marginTop: pixels(style.marginTop),
        marginBottom: pixels(style.marginBottom),
      });
    });

    const capacity = PAGE_INNER_HEIGHT_PX - footerHeight - FOOTER_GAP_PX;
    const shown = splitIntoShownPages(blocks, capacity);
    pages.push({ pagePosition, footerPosition, footerHeight, padding, capacity, blockPositions, blocks, shown });
  });

  const signature = JSON.stringify(
    pages.map((page) => [
      page.pagePosition,
      Math.round(page.footerHeight),
      page.shown.map((shown) => [shown.firstBlock, Math.round(shown.usedHeight)]),
    ]),
  );
  return { pages, signature };
}

/** Copie du pied de page de la feuille, posée en bas de la coupure, avec son numéro. */
function footerCopy(view: EditorView, footerPosition: number | null, number: string): HTMLElement {
  const footer = footerPosition === null ? null : view.nodeDOM(footerPosition);
  const copy = footer instanceof HTMLElement ? (footer.cloneNode(true) as HTMLElement) : document.createElement('div');
  copy.removeAttribute('data-type');
  copy.setAttribute('data-page-footer-copy', '');
  copy.setAttribute('data-page-number', number);
  copy.querySelectorAll('[contenteditable]').forEach((element) => element.removeAttribute('contenteditable'));
  return copy;
}

interface BreakSpec {
  remaining: number;
  previousMarginBottom: number;
  nextMarginTop: number;
  footerHeight: number;
  footerPosition: number | null;
  padding: number;
  number: string;
}

/**
 * La coupure dessine la fin de la feuille (l'espace qui reste, le pied de
 * page et son numéro, la marge basse), l'écart entre deux feuilles, puis la
 * marge haute de la feuille suivante. Ses marges négatives annulent celles des
 * blocs qui l'entourent : la feuille fait exactement une A4.
 */
function breakWidget(view: EditorView, spec: BreakSpec): HTMLElement {
  const element = document.createElement('div');
  element.setAttribute('data-page-break', 'auto');
  element.setAttribute('role', 'separator');
  element.setAttribute('aria-label', 'Saut de page automatique');
  element.contentEditable = 'false';
  element.style.margin = `${px(-spec.previousMarginBottom)} ${px(-spec.padding)} ${px(-spec.nextMarginTop)}`;

  const end = document.createElement('div');
  end.setAttribute('data-page-sheet-end', '');
  end.style.height = px(Math.max(0, spec.remaining) + FOOTER_GAP_PX + spec.footerHeight + spec.padding);
  end.style.paddingBottom = px(spec.padding);
  end.style.paddingLeft = px(spec.padding);
  end.style.paddingRight = px(spec.padding);
  end.appendChild(footerCopy(view, spec.footerPosition, spec.number));

  const gap = document.createElement('div');
  gap.setAttribute('data-page-gap', '');
  gap.style.height = px(PAGE_GAP_PX);

  const start = document.createElement('div');
  start.setAttribute('data-page-sheet-start', '');
  start.style.height = px(spec.padding);

  element.append(end, gap, start);
  return element;
}

function footerText(doc: PmNode, position: number | null): string {
  if (position === null) return '';
  return doc.nodeAt(position)?.textContent ?? '';
}

function decorationsFor(doc: PmNode, layout: Layout): DecorationSet {
  const total = layout.pages.reduce((count, page) => count + page.shown.length, 0);
  const decorations: Decoration[] = [];
  let number = 0;

  for (const page of layout.pages) {
    const footer = footerText(doc, page.footerPosition);
    page.shown.forEach((shown, index) => {
      number += 1;
      if (index === 0) return;
      const previous = page.shown[index - 1];
      const spec: BreakSpec = {
        remaining: page.capacity - previous.usedHeight,
        previousMarginBottom: page.blocks[shown.firstBlock - 1]?.marginBottom ?? 0,
        nextMarginTop: page.blocks[shown.firstBlock]?.marginTop ?? 0,
        footerHeight: page.footerHeight,
        footerPosition: page.footerPosition,
        padding: page.padding,
        number: `${number - 1} / ${total}`,
      };
      decorations.push(
        Decoration.widget(page.blockPositions[shown.firstBlock], (view) => breakWidget(view, spec), {
          side: -1,
          ignoreSelection: true,
          key: `auto-break:${JSON.stringify(spec)}:${footer}`,
        }),
      );
    });

    const node = doc.nodeAt(page.pagePosition);
    if (node !== null && page.shown.length > 1) {
      const sheets = page.shown.length;
      decorations.push(
        Decoration.node(page.pagePosition, page.pagePosition + node.nodeSize, {
          style: `min-height: ${px(sheets * PAGE_HEIGHT_PX + (sheets - 1) * PAGE_GAP_PX)}`,
        }),
      );
    }
    const footerNode = page.footerPosition === null ? null : doc.nodeAt(page.footerPosition);
    if (page.footerPosition !== null && footerNode !== null) {
      decorations.push(
        Decoration.node(page.footerPosition, page.footerPosition + footerNode.nodeSize, {
          'data-page-number': `${number} / ${total}`,
        }),
      );
    }
  }

  return DecorationSet.create(doc, decorations);
}

const schedule: (callback: () => void) => void = (callback) => {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(callback);
  else setTimeout(callback, 16);
};

export const AutoPagination = Extension.create({
  name: 'autoPagination',

  addProseMirrorPlugins() {
    return [
      new Plugin<PaginationState>({
        key: autoPaginationKey,
        state: {
          init: () => ({ decorations: DecorationSet.empty, signature: '' }),
          apply(tr, value, _old, state) {
            const layout = tr.getMeta(autoPaginationKey) as Layout | undefined;
            if (layout !== undefined) {
              return { decorations: decorationsFor(state.doc, layout), signature: layout.signature };
            }
            return tr.docChanged ? { ...value, decorations: value.decorations.map(tr.mapping, tr.doc) } : value;
          },
        },
        props: {
          decorations: (state) => autoPaginationKey.getState(state)?.decorations,
        },
        view(view) {
          let pending = false;
          let destroyed = false;

          const repaginate = () => {
            pending = false;
            if (destroyed || view.isDestroyed) return;
            const layout = measure(view);
            if (layout.signature === autoPaginationKey.getState(view.state)?.signature) return;
            view.dispatch(view.state.tr.setMeta(autoPaginationKey, layout).setMeta('addToHistory', false));
          };
          const request = () => {
            if (pending) return;
            pending = true;
            schedule(repaginate);
          };

          // Les polices qui arrivent et la largeur qui change déplacent les coupures.
          const resizes = typeof ResizeObserver === 'function' ? new ResizeObserver(request) : null;
          resizes?.observe(view.dom);
          if (typeof document !== 'undefined') void document.fonts?.ready.then(request);
          request();

          return {
            update: request,
            destroy: () => {
              destroyed = true;
              resizes?.disconnect();
            },
          };
        },
      }),
    ];
  },
});
