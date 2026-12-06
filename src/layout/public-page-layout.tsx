import type { ReactNode } from 'react';
import { ExternalLink } from '../icons';
import { cn } from '../utils';

export interface PublicPageLayoutProps {
  /** L'illustration au-dessus du titre (mascotte, logo…). */
  illustration: ReactNode;
  /** Le grand titre de la page, rendu en `<h1>`. */
  title: ReactNode;
  /** La phrase sous le titre. */
  description: ReactNode;
  /** Le formulaire ou le contenu propre à la page. */
  children: ReactNode;
  /** Colonne de droite, affichée à partir de `lg` (l'aperçu du tableau de bord de la connexion). */
  aside?: ReactNode;
  /** Les liens légaux du pied de page (mentions légales, CGU…), propres à chaque application. */
  legalLinks?: readonly PublicPageLegalLink[];
  /** Classes de la colonne de contenu. */
  className?: string;
}

export interface PublicPageLegalLink {
  label: string;
  href: string;
}

/**
 * PublicPageLayout — Template : la page publique d'une application hors coquille
 * (connexion, inscription, invitations).
 *
 * Une colonne centrée : l'illustration, un grand titre, une phrase en retrait,
 * puis le formulaire de la page ; les liens légaux en pied. Avec `aside`, une
 * seconde colonne occupe la moitié droite de l'écran à partir de `lg`.
 *
 * Les liens légaux suivent le contenu sur mobile (ancrés en absolu, ils se
 * superposaient au contenu dès qu'il dépassait la hauteur de l'écran) ; à
 * partir de `lg` ils sont ancrés en bas, dans une marge réservée.
 */
export function PublicPageLayout({ illustration, title, description, children, aside, legalLinks = [], className }: PublicPageLayoutProps) {
  return (
    <main
      data-slot="public-page-layout"
      className={cn(
        'relative min-h-svh bg-background text-foreground flex justify-center gap-6 p-4 sm:p-6',
        // L'aperçu de droite occupe tout l'écran, et pas plus.
        aside && 'lg:h-svh',
      )}
    >
      <div className="w-full flex-1 flex flex-col items-center justify-center relative lg:py-12">
        <div
          className={cn(
            'flex flex-col gap-6 lg:gap-8 flex-1 items-center justify-center w-full max-w-2xl px-2 sm:px-6 lg:px-12',
            className,
          )}
        >
          <div data-slot="public-page-illustration" className="flex items-center gap-2 [&>svg]:w-28 sm:[&>svg]:w-36 lg:[&>svg]:w-44 [&>svg]:h-auto [&>svg]:-translate-y-1">
            {illustration}
          </div>

          <div className="flex flex-col items-center gap-4 text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-balance">{title}</h1>
            <p data-slot="public-page-description" className="text-muted-foreground text-balance">
              {description}
            </p>
          </div>

          {children}
        </div>

        {legalLinks.length > 0 && (
        <nav
          data-slot="public-page-legal"
          aria-label="Informations légales"
          className="mt-8 w-full text-center text-sm text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 justify-center lg:mt-0 lg:absolute lg:bottom-0 lg:left-0 lg:right-0"
        >
          {legalLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline inline-flex items-center gap-1"
            >
              {link.label}
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          ))}
        </nav>
        )}
      </div>

      {aside}
    </main>
  );
}
