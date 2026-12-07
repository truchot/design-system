import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Radix (infobulles, menus) se mesure avec ResizeObserver, absent de jsdom.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
}

// cmdk et la saisie de formule amènent l'élément actif en vue : jsdom n'en sait rien.
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView ??= function scrollIntoView(): void {};
}

// ProseMirror mesure la sélection (coordsAtPos) quand un éditeur la fait
// défiler en vue : jsdom n'a pas Range.getClientRects, et l'erreur, levée
// hors du test, faisait échouer `npm test` une fois sur deux.
if (typeof Range !== 'undefined') {
  Range.prototype.getClientRects ??= function getClientRects(): DOMRectList {
    return Object.assign([], { item: () => null }) as unknown as DOMRectList;
  };
  Range.prototype.getBoundingClientRect ??= function getBoundingClientRect(): DOMRect {
    return new DOMRect(0, 0, 0, 0);
  };
}

afterEach(() => {
  cleanup();
});
