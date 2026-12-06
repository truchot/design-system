import { Node, mergeAttributes } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { Node as PmNode } from '@tiptap/pm/model';

/**
 * PageFooter node — inline-editable footer anchored at the bottom of each page.
 * Editing the footer on any page syncs content to all other pages via a
 * ProseMirror appendTransaction plugin.
 */
export const PageFooter = Node.create({
  name: 'pageFooter',
  group: 'pageFooter',
  content: 'block+',
  defining: true,
  isolating: true,
  draggable: false,
  selectable: false,

  parseHTML() {
    return [{ tag: 'div[data-type="page-footer"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'page-footer' }),
      0,
    ];
  },

  addKeyboardShortcuts() {
    return {
      // Prevent deleting the footer node via Backspace at the start
      Backspace: ({ editor }) => {
        const { $anchor } = editor.state.selection;
        // Walk up to find if we're inside a pageFooter
        for (let d = $anchor.depth; d > 0; d--) {
          if ($anchor.node(d).type.name === 'pageFooter') {
            // If cursor is at the very start of the footer's first child, swallow the key
            const parentOffset = $anchor.parentOffset;
            if (parentOffset === 0 && $anchor.index(d) === 0) {
              return true;
            }
            break;
          }
        }
        return false;
      },
      // Prevent deleting the footer node via Delete at the end
      Delete: ({ editor }) => {
        const { $anchor } = editor.state.selection;
        for (let d = $anchor.depth; d > 0; d--) {
          if ($anchor.node(d).type.name === 'pageFooter') {
            const parent = $anchor.parent;
            const footerNode = $anchor.node(d);
            // If cursor is at the very end of the footer's last child, swallow the key
            if (
              $anchor.parentOffset === parent.content.size &&
              $anchor.index(d) === footerNode.childCount - 1
            ) {
              return true;
            }
            break;
          }
        }
        return false;
      },
    };
  },

  addProseMirrorPlugins() {
    const pluginKey = new PluginKey('pageFooterSync');

    return [
      new Plugin({
        key: pluginKey,

        appendTransaction(transactions, oldState, newState) {
          // Only act if the document actually changed
          const docChanged = transactions.some((tr) => tr.docChanged);
          if (!docChanged) return null;

          // Collect all pageFooter nodes with their positions
          const footerType = newState.schema.nodes.pageFooter;
          if (!footerType) return null;

          interface FooterInfo {
            pos: number;
            node: PmNode;
          }

          const newFooters: FooterInfo[] = [];
          newState.doc.descendants((node, pos) => {
            if (node.type === footerType) {
              newFooters.push({ pos, node });
              return false; // don't descend into footer
            }
            return true;
          });

          if (newFooters.length <= 1) return null;

          // Collect old footers to find which one changed
          const oldFooterType = oldState.schema.nodes.pageFooter;
          if (!oldFooterType) return null;

          const oldFooters: FooterInfo[] = [];
          oldState.doc.descendants((node, pos) => {
            if (node.type === oldFooterType) {
              oldFooters.push({ pos, node });
              return false;
            }
            return true;
          });

          // Find the footer that was modified by comparing content
          let changedFooter: FooterInfo | null = null;

          for (let i = 0; i < newFooters.length; i++) {
            const newF = newFooters[i];
            const oldF = oldFooters[i];

            // If there's no corresponding old footer (new page added), skip
            if (!oldF) continue;

            // Compare content
            if (!newF.node.content.eq(oldF.node.content)) {
              changedFooter = newF;
              break;
            }
          }

          if (!changedFooter) return null;

          // Sync all other footers to match the changed one
          const tr = newState.tr;
          let offset = 0;

          for (const footer of newFooters) {
            if (footer.pos === changedFooter.pos) continue;

            // Skip if content is already the same
            if (footer.node.content.eq(changedFooter.node.content)) continue;

            // Replace the footer's content (pos+1 to pos+1+oldContentSize)
            const from = footer.pos + 1 + offset;
            const to = from + footer.node.content.size;
            const newContent = changedFooter.node.content;

            tr.replaceWith(from, to, newContent);
            offset += newContent.size - footer.node.content.size;
          }

          return tr.steps.length > 0 ? tr : null;
        },
      }),
    ];
  },
});
