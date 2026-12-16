import type { DocumentCustomBlock } from './extensions/CustomBlock';

/**
 * Les blocs que l'éditeur sait faire lui-même. « headings » propose les
 * titres 1 à 4 (un titre 5 ou 6 déjà présent s'y ajoute quand on y est).
 */
export type DocumentEditorBlock = 'paragraph' | 'headings' | 'bulletList' | 'orderedList' | 'image' | 'pageBreak';

/**
 * Un bloc qu'un modèle peut contenir : un bloc de l'éditeur, par son nom, ou
 * un bloc de l'application, qu'elle décrit (nom, libellé, icône, rendu).
 */
export type DocumentBlock = DocumentEditorBlock | DocumentCustomBlock;

/** Les blocs de l'éditeur, dans l'ordre du menu : ce qu'il propose quand l'application ne dit rien. */
export const DOCUMENT_EDITOR_BLOCKS: readonly DocumentEditorBlock[] = ['paragraph', 'headings', 'bulletList', 'orderedList', 'image', 'pageBreak'];

/** Les blocs de l'application parmi ces blocs : ceux que l'éditeur ajoute à son schéma. */
export function applicationBlocksOf(blocks: readonly DocumentBlock[]): DocumentCustomBlock[] {
  return blocks.filter((block): block is DocumentCustomBlock => typeof block !== 'string');
}
