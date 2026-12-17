/**
 * Le style d'un document dans l'éditeur : couleurs, typographie, listes et
 * page. L'application peut le dériver de son propre thème d'impression, pour
 * que l'écran et le PDF se superposent ; sinon le style par défaut s'applique.
 */

// ─── Types ──────────────────────────────────────────────

interface TypographyLevel {
  fontSize: string;
  lineHeight: number;
  fontWeight: number;
  color: string;
  marginTop: string;
  marginBottom: string;
}

interface FooterTypography {
  fontSize: string;
  lineHeight: number;
  color: string;
}

export interface DocumentStyleDTO {
  colors: {
    title: string;
    body: string;
    muted: string;
    border: string;
    background: string;
  };
  typography: {
    h1: TypographyLevel;
    h2: TypographyLevel & { borderBottom?: string };
    h3: TypographyLevel;
    h4: TypographyLevel;
    body: TypographyLevel;
    lead: TypographyLevel;
    small: TypographyLevel;
    /** Le texte à chasse fixe (style « mono »), dans sa propre police. */
    mono?: TypographyLevel & { fontFamily: string };
    footer: FooterTypography;
  };
  list: {
    itemGap: string;
    indent: string;
    marginY: string;
  };
  page: {
    maxWidth: string;
    paddingX: string;
    paddingY: string;
    fontFamily: string;
    /**
     * L'écart entre deux taquets de tabulation : une tabulation envoie la
     * suite au taquet suivant. La moitié de la largeur utile fait deux
     * colonnes, comme le PDF. Absent : le taquet du navigateur.
     */
    tabStop?: string;
  };
}

/** Le nom que l'éditeur expose. */
export type DocumentStyle = DocumentStyleDTO;

// ─── Default ────────────────────────────────────────────

/** Un document A4 sobre, en gris sur blanc, dans la police sans empattement de l'interface. */
export const defaultDocumentStyle: DocumentStyleDTO = {
  colors: {
    title: '#1f2937',
    body: '#374151',
    muted: '#6b7280',
    border: '#e5e6ea',
    background: '#f5f5f5'
  },
  typography: {
    h1: {
      fontSize: '29px',
      lineHeight: 1.3,
      fontWeight: 600,
      color: '#1f2937',
      marginTop: '0px',
      marginBottom: '0px'
    },
    h2: {
      fontSize: '23px',
      lineHeight: 1.3,
      fontWeight: 600,
      color: '#1f2937',
      marginTop: '51px',
      marginBottom: '0px',
      borderBottom: '1px solid #e5e6ea'
    },
    h3: {
      fontSize: '21px',
      lineHeight: 1.3,
      fontWeight: 600,
      color: '#1f2937',
      marginTop: '40px',
      marginBottom: '0px'
    },
    h4: {
      fontSize: '16px',
      lineHeight: 1.3,
      fontWeight: 600,
      color: '#1f2937',
      marginTop: '29px',
      marginBottom: '0px'
    },
    body: {
      fontSize: '14px',
      lineHeight: 1.75,
      fontWeight: 400,
      color: '#374151',
      marginTop: '21px',
      marginBottom: '0px'
    },
    lead: {
      fontSize: '16px',
      lineHeight: 1.6,
      fontWeight: 400,
      color: '#6b7280',
      marginTop: '21px',
      marginBottom: '0px'
    },
    small: {
      fontSize: '12px',
      lineHeight: 1.4,
      fontWeight: 400,
      color: '#6b7280',
      marginTop: '0px',
      marginBottom: '0px'
    },
    mono: {
      fontSize: '11px',
      lineHeight: 1.75,
      fontWeight: 400,
      color: '#1f2937',
      marginTop: '21px',
      marginBottom: '0px',
      fontFamily: '"Courier New", Courier, ui-monospace, monospace'
    },
    footer: {
      fontSize: '11px',
      lineHeight: 1.3,
      color: '#6b7280'
    }
  },
  list: {
    itemGap: '7px',
    indent: '27px',
    marginY: '21px'
  },
  page: {
    maxWidth: '792px',
    paddingX: '48px',
    paddingY: '48px',
    fontFamily: 'var(--font-sans, ui-sans-serif, system-ui, sans-serif)',
    tabStop: '348px'
  }
};
