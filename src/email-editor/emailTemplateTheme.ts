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
}

export const DEFAULT_EMAIL_TEMPLATE_THEME: EmailTemplateTheme = {
  classPrefix: 'email',
  accentColor: '#1A444A',
  variableBackground: '#E6F0EF',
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
