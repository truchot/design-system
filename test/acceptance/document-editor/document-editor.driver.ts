// Layer 3 — the protocol-driver port of the document editor, as an
// application embeds it: its content, its variables, its logo, its formulas.

/** What the application hands the editor. */
export interface DocumentSetup {
  /** Paragraphs of the first page, variables written `{{key}}`. */
  paragraphs: string[];
  /** A « Logo » block above the paragraphs. */
  withLogoBlock?: boolean;
  /** The image the application gives the « Logo » block; `null` when it has none. */
  logoUrl?: string | null;
  /** The variables of the « Variables » menu, by key and label. */
  variables?: { key: string; label: string }[];
  /** Formulas offered, with the catalogue of numeric data they may cite. */
  formulas?: { data: { key: string; label: string; example: string }[] };
  placeholder?: string;
  /** The application's name for the logo block. */
  logoLabel?: string;
  /** What the logo block says, on hover, while there is no logo. */
  logoHint?: string;
}

export interface DocumentEditorDriver {
  open(setup: DocumentSetup): Promise<void>;
  /** Address of the image the « Logo » block shows, `null` when it shows none. */
  logoImage(): Promise<string | null>;
  /** Text of the example shown in place of a missing logo, `null` when none. */
  logoExample(): Promise<string | null>;
  /** Alternative text of the logo image, `null` when it shows none. */
  logoImageName(): Promise<string | null>;
  /** What the logo example says on hover, `null` when it says nothing. */
  logoHint(): Promise<string | null>;
  /** Labels offered by the block type menu of the toolbar. */
  blockTypes(): Promise<string[]>;
  /** Labels of the variable pills, in reading order. */
  pills(): Promise<string[]>;
  /** Puts the caret in the document, which shows the toolbar of the block. */
  enter(): Promise<void>;
  /** Labels offered by the « Variables » menu: its variables, then its actions. */
  variablesMenu(): Promise<string[]>;
  /** Picks an entry of the « Variables » menu. */
  chooseInVariablesMenu(label: string): Promise<void>;
  /** Opens the list of data in the formula being written; their labels and example values. */
  formulaData(): Promise<{ label: string; value: string }[]>;
  /** The text of the document the editor last handed back, `null` before any change. */
  storedText(): Promise<string | null>;
  /** Text shown by an empty page. */
  emptyPageText(): Promise<string | null>;
  close(): Promise<void>;
}
