import { Extension } from '@tiptap/core';

export interface FormulaShortcutOptions {
  /** L'éditeur propose-t-il des formules (calculs de l'organisme disponibles) ? */
  canOpen: () => boolean;
  /** Ouvre la saisie d'une formule au curseur. */
  onOpen: () => void;
}

/**
 * « = » en début de mot ouvre une formule, comme dans un tableur. Au milieu
 * d'un mot (« a=b »), c'est un signe égal comme un autre.
 */
export const FormulaShortcut = Extension.create<FormulaShortcutOptions>({
  name: 'formulaShortcut',

  addOptions() {
    return { canOpen: () => false, onOpen: () => undefined };
  },

  addKeyboardShortcuts() {
    return {
      '=': () => {
        if (!this.options.canOpen()) return false;
        const { $from, empty } = this.editor.state.selection;
        if (!empty || !$from.parent.isTextblock) return false;
        const before = $from.parent.textBetween(0, $from.parentOffset, undefined, '￼');
        if (before !== '' && !/\s$/.test(before)) return false;
        this.options.onOpen();
        return true;
      },
    };
  },
});
