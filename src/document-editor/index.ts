/**
 * Éditeur de documents : des pages A4 qui se coupent toutes seules, un pied de
 * page répété, des blocs (titres, listes, images, signatures) que l'on déplace
 * comme dans l'éditeur de blocs de WordPress, des variables en pastilles et
 * des formules libres.
 *
 * Interface seule : aucune donnée métier, aucune action serveur. L'application
 * fournit le contenu, les variables, leurs images et, si elle le veut, les
 * calculs et le dépôt d'images.
 */
export { DocumentEditor, type DocumentEditorProps } from './DocumentEditor';
export { DocumentEditorToolbar, TOOLBAR_LABEL as DOCUMENT_TOOLBAR_LABEL } from './DocumentEditorToolbar';

// Contenu
export { emptyPageDocument, defaultPageFooterNode, type TiptapDocument, type TiptapNode } from './model/TemplateContent';
export { templateVariablePattern, type TemplateVariableData } from './model/TemplateVariable';
export { isContentEqual } from './model/isContentEqual';
export { toEditorDocument, toStoredDocument, type EditorDocumentOptions } from './templateVariableDocument';

// Mise en page
export { defaultDocumentStyle, type DocumentStyle, type DocumentStyleDTO } from './model/DocumentStyle';
export {
  FOOTER_GAP_PX,
  PAGE_GAP_PX,
  PAGE_HEIGHT_PX,
  PAGE_INNER_HEIGHT_PX,
  PAGE_MARGIN_PX,
  PAGE_WIDTH_PX,
  PX_PER_PT,
} from './model/PageGeometry';
export {
  IMAGE_DEFAULT_BOX,
  IMAGE_GAP,
  IMAGE_WIDTH_BOUNDS,
  LOGO_BOX,
  LOGO_GAP,
  boundedImageWidth,
  imageSize,
} from './model/imageGeometry';

// Images
export {
  ImageEditingContext,
  useImageEditing,
  type ImageEditing,
  type ImageVariable,
  type ReplaceVariableImage,
  type UploadImage,
} from './imageEditing';

// Extensions TipTap, pour un rendu ou un éditeur composé autrement
export { PageDocument, Page, PageBreakCommands } from './extensions/PageBreak';
export { PageFooter } from './extensions/PageFooter';
export { AutoPagination } from './extensions/AutoPagination';
export { SignatureBlock } from './extensions/SignatureBlock';
export { ImageBlock, IMAGE_NODE, type ImageAttributes } from './extensions/ImageBlock';
export { CustomBlockCommands, customBlockNode, type DocumentCustomBlock } from './extensions/CustomBlock';
export { DOCUMENT_EDITOR_BLOCKS, type DocumentBlock, type DocumentEditorBlock } from './blocks';
export { StyledParagraph } from './extensions/ParagraphStyle';
export { TemplateVariableNode, TEMPLATE_VARIABLE_NODE } from './extensions/TemplateVariableNode';

// Formules
export type {
  CalculationOutcome,
  EditorCalculation,
  EditorCalculations,
  FormulaCatalog,
} from './formula/editorCalculations';
export type { FormulaNode, FormulaOperator, FormulaQuantity, FormulaVariable } from './formula/engine/formulaTree';
export { parseCalculation, calculationSource, splitCalculationSource, type Calculation } from './formula/engine/parseCalculation';
export { parseFormula, formulaSegments, type FormulaSegment } from './formula/engine/parseFormula';
export { evaluateFormula } from './formula/engine/evaluateFormula';
export { calculateFormula } from './formula/engine/calculateFormula';
export {
  formatCalculationResult,
  parseCalculationFormat,
  MISSING_CALCULATION_RESULT,
  type CalculationFormat,
} from './formula/engine/calculationFormat';
export { parseFrenchNumber } from './formula/engine/parseFrenchNumber';
export { suggestCalculationFormats } from './formula/engine/suggestCalculationFormats';
export { FormulaError, type FormulaErrorCode } from './formula/engine/FormulaError';
export { CALCULATION_NAME_LENGTH, normalizeCalculationName } from './formula/engine/calculationName';
export { Result } from './formula/engine/Result';
