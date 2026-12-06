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

afterEach(() => {
  cleanup();
});
