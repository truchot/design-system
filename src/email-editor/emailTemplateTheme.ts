import { EMAIL_CONTENT_TYPOGRAPHY, type EmailContentTypography } from './content/contentTypography';

/**
 * Le contrat entre l'éditeur et le gabarit d'envoi de l'application.
 *
 * L'éditeur rédige **dans** le gabarit réel, chargé dans une iframe : il se
 * monte dans la carte du gabarit (`<préfixe>-card`, une `table` dont la
 * première cellule reçoit le contenu) et pose sur le bouton, les liens et les
 * pastilles les classes que la feuille du gabarit connaît (`<préfixe>-button`,
 * `<préfixe>-link`, `<préfixe>-variable`), pour qu'ils aient la même allure
 * dans la rédaction et dans la boîte de réception, mode sombre compris.
 */
export interface EmailTemplateTheme {
  /** Préfixe des classes du gabarit : `email` donne `email-card`, `email-button`… */
  classPrefix: string;
  /** Couleur des liens, du contour d'un bloc sélectionné et du texte des pastilles. */
  accentColor: string;
  /** Fond des pastilles de variables. */
  variableBackground: string;
  /** Fond du bouton, posé en ligne comme dans l'e-mail envoyé (noir par défaut). */
  buttonBackground?: string;
  /** Texte du bouton (blanc par défaut). */
  buttonColor?: string;
  /** Place du bouton dans la carte (centré par défaut). */
  buttonAlign?: 'left' | 'center' | 'right';
  /**
   * Forme du bouton, en déclarations CSS (`'border-radius': '0'`, `border`,
   * `padding-left`…), posées par-dessus celles par défaut.
   */
  buttonStyle?: Readonly<Record<string, string>>;
  /** Typographie des paragraphes (listes comprises) et des titres ; ce qui manque garde la valeur par défaut. */
  typography?: {
    paragraph?: Partial<EmailContentTypography>;
    heading?: Partial<EmailContentTypography>;
  };
}

export const DEFAULT_EMAIL_TEMPLATE_THEME: EmailTemplateTheme = {
  classPrefix: 'email',
  accentColor: '#1A1A1A',
  variableBackground: '#EEEEEE',
  buttonBackground: '#000000',
  buttonColor: '#ffffff',
};

/** Les classes du gabarit, dérivées du préfixe. */
export function emailTemplateClasses(theme: Pick<EmailTemplateTheme, 'classPrefix'> = DEFAULT_EMAIL_TEMPLATE_THEME) {
  const prefix = theme.classPrefix;
  return {
    card: `${prefix}-card`,
    button: `${prefix}-button`,
    link: `${prefix}-link`,
    variable: `${prefix}-variable`,
  };
}

/**
 * La typographie du thème, complétée par celle par défaut. Le gabarit d'envoi
 * et la feuille de rédaction lisent tous deux cette fonction : ils ne peuvent
 * pas diverger.
 */
export function emailTemplateTypography(theme: Pick<EmailTemplateTheme, 'typography'> = {}): {
  paragraph: EmailContentTypography;
  heading: EmailContentTypography;
} {
  return {
    paragraph: { ...EMAIL_CONTENT_TYPOGRAPHY.paragraph, ...theme.typography?.paragraph },
    heading: { ...EMAIL_CONTENT_TYPOGRAPHY.heading, fontWeight: '700', ...theme.typography?.heading },
  };
}
