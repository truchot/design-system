import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { SignatureBlockView } from './SignatureBlockView';

export const SignatureBlock = Node.create({
  name: 'signatureBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  isolating: true,

  addAttributes() {
    return {
      titleLine1: { default: 'Fait en double exemplaire' },
      titleLine2: { default: 'À {{org_city}}, le {{signature_date}}' },
      leftLabel: { default: 'Pour {{company_name}}' },
      leftSubtitle: { default: '(...)' },
      rightLabel: { default: 'Pour {{org_name}}' },
      rightSubtitle: { default: '(...)' },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="signature-block"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'signature-block' }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(SignatureBlockView);
  },
});
