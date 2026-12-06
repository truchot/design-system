'use client';

import { NodeViewWrapper } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/react';
import { useCallback, useRef, type KeyboardEvent, type ClipboardEvent } from 'react';

type AttrName =
  | 'titleLine1'
  | 'titleLine2'
  | 'leftLabel'
  | 'leftSubtitle'
  | 'rightLabel'
  | 'rightSubtitle';

interface EditableFieldProps {
  value: string;
  attrName: AttrName;
  className: string;
  updateAttributes: NodeViewProps['updateAttributes'];
}

function EditableField({ value, attrName, className, updateAttributes }: EditableFieldProps) {
  const ref = useRef<HTMLSpanElement>(null);

  // SECURITY: Blur handler reads textContent (not innerHTML) to prevent XSS on output.
  const handleBlur = useCallback(() => {
    const text = ref.current?.textContent ?? '';
    if (text !== value) {
      updateAttributes({ [attrName]: text });
    }
  }, [attrName, value, updateAttributes]);

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  }, []);

  // SECURITY: Paste handler intentionally strips all HTML markup via getData('text/plain')
  // to prevent stored XSS. The textContent read on blur also prevents XSS on output.
  // Do not change to innerHTML or insertAdjacentHTML without security review.
  const handlePaste = useCallback((e: ClipboardEvent<HTMLSpanElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    range.deleteContents();
    range.insertNode(document.createTextNode(text));
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  return (
    <span
      ref={ref}
      className={`signature-editable ${className}`}
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onMouseDown={handleMouseDown}
    >
      {value}
    </span>
  );
}

export function SignatureBlockView({ node, updateAttributes }: NodeViewProps) {
  const attrs = node.attrs as Record<AttrName, string>;

  return (
    <NodeViewWrapper data-type="signature-block">
      <div className="signature-block">
        <div className="signature-title">
          <EditableField
            value={attrs.titleLine1}
            attrName="titleLine1"
            className="signature-title-line"
            updateAttributes={updateAttributes}
          />
          <EditableField
            value={attrs.titleLine2}
            attrName="titleLine2"
            className="signature-title-line"
            updateAttributes={updateAttributes}
          />
        </div>
        <div className="signature-columns">
          <div className="signature-party">
            <EditableField
              value={attrs.leftLabel}
              attrName="leftLabel"
              className="signature-label"
              updateAttributes={updateAttributes}
            />
            <EditableField
              value={attrs.leftSubtitle}
              attrName="leftSubtitle"
              className="signature-subtitle"
              updateAttributes={updateAttributes}
            />
            <div className="signature-box" />
          </div>
          <div className="signature-party">
            <EditableField
              value={attrs.rightLabel}
              attrName="rightLabel"
              className="signature-label"
              updateAttributes={updateAttributes}
            />
            <EditableField
              value={attrs.rightSubtitle}
              attrName="rightSubtitle"
              className="signature-subtitle"
              updateAttributes={updateAttributes}
            />
            <div className="signature-box" />
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
}
