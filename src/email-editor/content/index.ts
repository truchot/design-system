/**
 * Contenu d'un e-mail rédigé dans l'éditeur, sans React ni rendu : ce que le
 * navigateur et le serveur partagent (`@truchot/design-system/email-editor/content`).
 */
export type {
  EmailButtonBlock,
  EmailContentBlock,
  EmailHeadingBlock,
  EmailImageBlock,
  EmailInlineRun,
  EmailParagraphBlock,
  EmailListBlock,
} from './EmailContentBlock';
export { EMAIL_EDITOR_NODE, EMAIL_URL_PREFIX, emailInlineRunsOf, isEmailTextBlock } from './EmailContentBlock';
export { EmailContent, HTTPS_ONLY_POLICY } from './EmailContent';
export type {
  EmailContentPolicy,
  EmailTiptapDocument,
  EmailTiptapDocumentOptions,
  EmailTiptapNode,
} from './EmailContent';
export { fillEmailContent } from './fillEmailContent';
export {
  EMAIL_VARIABLE_PATTERN,
  emailVariableKeysIn,
  emailVariablePlaceholder,
  splitEmailVariables,
} from './emailVariables';
export type { EmailVariableSegment } from './emailVariables';
export { EMAIL_CONTENT_TYPOGRAPHY, EMAIL_LIST_LAYOUT } from './contentTypography';
export { EMAIL_BLOCK_SKIN_ATTRIBUTE, EMAIL_BLOCK_SKIN_SAMPLES, EMAIL_BLOCK_SKIN_TOKEN } from './emailBlockSkins';
// Le thème, sans React : le gabarit d'envoi, côté serveur, lit le même que l'éditeur.
export {
  DEFAULT_EMAIL_TEMPLATE_THEME,
  emailTemplateClasses,
  type EmailTemplateTheme,
} from '../emailTemplateTheme';
