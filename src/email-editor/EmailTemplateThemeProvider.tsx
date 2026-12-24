'use client';

import * as React from 'react';

import { DEFAULT_EMAIL_TEMPLATE_THEME, type EmailTemplateTheme } from './emailTemplateTheme';

const EmailTemplateThemeContext = React.createContext<EmailTemplateTheme>(DEFAULT_EMAIL_TEMPLATE_THEME);

export interface EmailTemplateThemeProviderProps {
  theme: EmailTemplateTheme;
  children: React.ReactNode;
}

/**
 * Déclare une fois le thème d'e-mail de la plateforme : tout éditeur rendu
 * dessous le prend, sans qu'aucun écran ne le connaisse. La propriété `theme`
 * d'un éditeur passe avant.
 */
export function EmailTemplateThemeProvider({ theme, children }: EmailTemplateThemeProviderProps) {
  return <EmailTemplateThemeContext.Provider value={theme}>{children}</EmailTemplateThemeContext.Provider>;
}

/** Le thème du provider le plus proche, ou `DEFAULT_EMAIL_TEMPLATE_THEME`. */
export function useEmailTemplateTheme(): EmailTemplateTheme {
  return React.useContext(EmailTemplateThemeContext);
}
