/**
 * Éditeur d'e-mail : rédaction dans le gabarit réel, barre d'outils flottante.
 *
 * Interface seule : aucune action serveur, aucun paquet métier. Chaque usage
 * (campagnes, modèles d'e-mails système) lui passe ce qu'il autorise.
 */
export { EmailEditorCanvas, type EmailEditorCanvasProps } from './EmailEditorCanvas';
export { createEmailEditorExtensions } from './emailEditorExtensions';
export { EmailComposer, composerStyles, type EmailComposerProps, type EmailBlockRect } from './EmailComposer';
export { EmailEditorToolbar } from './EmailEditorToolbar';
export {
  DEFAULT_EMAIL_TEMPLATE_THEME,
  emailTemplateClasses,
  emailTemplateTypography,
  type EmailTemplateTheme,
} from './emailTemplateTheme';
export {
  EmailTemplateThemeProvider,
  useEmailTemplateTheme,
  type EmailTemplateThemeProviderProps,
} from './EmailTemplateThemeProvider';
export { EmailSubjectField, EmailSubjectValue, type EmailSubjectFieldProps, type EmailSubjectValueProps } from './EmailSubjectField';
export {
  EmailSubjectInput,
  type EmailSubjectInputHandle,
  type EmailSubjectInputProps,
} from './EmailSubjectInput';
export type {
  EmailEditorFeatures,
  EmailEditorImageUpload,
  EmailEditorImageUploadResult,
  EmailEditorVariable,
} from './emailEditorFeatures';
