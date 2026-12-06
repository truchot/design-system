import type { TiptapDocument, TiptapNode } from './TemplateContent';

/**
 * Lightweight structural comparison of two TiptapDocument objects.
 *
 * Advantages over `JSON.stringify(a) === JSON.stringify(b)`:
 *   - Short-circuits on first difference (no need to traverse entire tree)
 *   - Not affected by key ordering in `attrs` objects
 *   - Does not allocate large intermediate strings
 */
export function isContentEqual(
  a: TiptapDocument | null | undefined,
  b: TiptapDocument | null | undefined,
): boolean {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (a.type !== b.type) return false;
  return areNodeArraysEqual(a.content, b.content);
}

function areNodeArraysEqual(
  a: TiptapNode[] | undefined,
  b: TiptapNode[] | undefined,
): boolean {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  if (a.length !== b.length) return false;

  for (let i = 0; i < a.length; i++) {
    if (!areNodesEqual(a[i], b[i])) return false;
  }
  return true;
}

function areNodesEqual(a: TiptapNode, b: TiptapNode): boolean {
  if (a === b) return true;
  if (a.type !== b.type) return false;
  if (a.text !== b.text) return false;

  // Compare attrs (Record<string, unknown>)
  if (!areAttrsEqual(a.attrs, b.attrs)) return false;

  // Compare marks
  if (!areMarksEqual(a.marks, b.marks)) return false;

  // Recurse into content children
  return areNodeArraysEqual(a.content, b.content);
}

function areAttrsEqual(
  a: Record<string, unknown> | undefined,
  b: Record<string, unknown> | undefined,
): boolean {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!shallowEqual(a[key], b[key])) return false;
  }
  return true;
}

function areMarksEqual(
  a: Array<{ type: string; attrs?: Record<string, unknown> }> | undefined,
  b: Array<{ type: string; attrs?: Record<string, unknown> }> | undefined,
): boolean {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  if (a.length !== b.length) return false;

  for (let i = 0; i < a.length; i++) {
    if (a[i].type !== b[i].type) return false;
    if (!areAttrsEqual(a[i].attrs, b[i].attrs)) return false;
  }
  return true;
}

/**
 * Shallow equality for attr values (primitives, null, undefined).
 * Tiptap attrs are flat key-value maps with primitive values in practice.
 */
function shallowEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a !== typeof b) return false;

  // Attrs values are primitives in Tiptap (string, number, boolean, null).
  // If we encounter objects (unlikely), fall back to JSON comparison.
  if (typeof a === 'object') {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  return false;
}
