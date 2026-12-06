/**
 * Regression guard for a CSP incident — production's nonce-only `style-src-elem`
 * CSP blocked the document editor's styling, because:
 *   (a) Tiptap's own `injectCSS` (default: true) creates its <style> tag via
 *       `setAttribute('nonce', ...)`, which the CSP does not honor for
 *       script-inserted elements;
 *   (b) `generateEditorCSS()`'s <style> was rendered as JSX with a `nonce`
 *       attribute, which has the same problem.
 *
 * This test guards the *cause* at the unit level (config + nonce plumbing).
 * It does not, and structurally cannot without a real browser under a real
 * CSP, verify the *rendered outcome* (actual CSP acceptance, actual visual
 * styling) — that remains a manual check on a production build.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { CspNonceProvider } from '../../index';
import { DocumentEditor } from '../DocumentEditor';

// The parameter is declared even though the stub ignores it: `vi.fn(() => null)`
// infers a zero-arity signature, which types `mock.calls[i]` as the empty tuple
// `[]` and makes the `calls[0][0]` assertion below a compile error (TS2493).
const useEditorSpy = vi.hoisted(() => vi.fn((_options?: unknown) => null));

vi.mock('@tiptap/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tiptap/react')>();
  return {
    ...actual,
    useEditor: useEditorSpy,
  };
});

const TEST_NONCE = 'unit-test-nonce-abc123';

describe('DocumentEditor — CSP nonce regression guard (a CSP incident)', () => {
  beforeEach(() => {
    useEditorSpy.mockClear();
  });

  afterEach(() => {
    cleanup();
    // Defensive: the component's own effect cleanup should already remove
    // its <style> tag on unmount — this just guards against test pollution
    // if that cleanup ever regresses.
    document.head.querySelectorAll('style').forEach((el) => el.remove());
  });

  it('invokes useEditor() with injectCSS disabled', () => {
    render(<CspNonceProvider nonce={TEST_NONCE}><DocumentEditor content={null} onUpdate={() => {}} /></CspNonceProvider>);

    expect(useEditorSpy).toHaveBeenCalledTimes(1);
    const options = useEditorSpy.mock.calls[0]?.[0] as { injectCSS?: boolean } | undefined;
    expect(options?.injectCSS).toBe(false);
  });

  it('renders no <style> element with a missing or empty nonce', () => {
    render(<CspNonceProvider nonce={TEST_NONCE}><DocumentEditor content={null} onUpdate={() => {}} /></CspNonceProvider>);

    const styleEls = Array.from(document.querySelectorAll('style'));
    expect(styleEls.length).toBeGreaterThan(0);
    for (const el of styleEls) {
      expect(el.nonce).toBe(TEST_NONCE);
    }
  });

  it('removes its injected <style> element on unmount', () => {
    const { unmount } = render(<CspNonceProvider nonce={TEST_NONCE}><DocumentEditor content={null} onUpdate={() => {}} /></CspNonceProvider>);

    expect(document.head.querySelectorAll('style').length).toBeGreaterThan(0);
    unmount();
    expect(document.head.querySelectorAll('style').length).toBe(0);
  });
});
