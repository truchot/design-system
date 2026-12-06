import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useIsMobile } from '../use-mobile';

function withoutMatchMedia(width: number, run: () => void): void {
  const matchMedia = window.matchMedia;
  const innerWidth = window.innerWidth;
  Reflect.deleteProperty(window, 'matchMedia');
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  try {
    run();
  } finally {
    if (matchMedia) window.matchMedia = matchMedia;
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: innerWidth });
  }
}

describe('useIsMobile, in a browser without matchMedia', () => {
  it('Given a phone-width window, When the hook mounts, Then it says mobile without throwing', () => {
    withoutMatchMedia(390, () => {
      const { result } = renderHook(() => useIsMobile());
      expect(result.current).toBe(true);
    });
  });

  it('Given a desktop-width window, When the hook mounts, Then it says not mobile', () => {
    withoutMatchMedia(1440, () => {
      const { result } = renderHook(() => useIsMobile());
      expect(result.current).toBe(false);
    });
  });
});
