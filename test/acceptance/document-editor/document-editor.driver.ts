// Layer 3 — the protocol-driver port of the document editor, as an
// application embeds it: its content, its variables, its images, its formulas.

/** What the application hands the editor. */
export interface DocumentSetup {
  /** Paragraphs of the first page, variables written `{{key}}`. */
  paragraphs: string[];
  /** An image block above the paragraphs, showing the image variable of this key. */
  withImageBlockOf?: string;
  /** A logo block as documents saved it before image blocks existed, above the paragraphs. */
  withLegacyLogoBlock?: boolean;
  /** The image variables, by key and label. */
  imageVariables?: { key: string; label: string }[];
  /** The address of each image variable's image; `null` when it has none. */
  imageValues?: Record<string, string | null>;
  /** The image variable an old logo block becomes. */
  logoVariable?: string;
  /** The variables of the « Variables » menu, by key and label. */
  variables?: { key: string; label: string }[];
  /** Formulas offered, with the catalogue of numeric data they may cite. */
  formulas?: { data: { key: string; label: string; example: string }[] };
  placeholder?: string;
}

export interface DocumentEditorDriver {
  open(setup: DocumentSetup): Promise<void>;
  /** Address of the picture the image block shows, `null` when it shows none. */
  shownImage(): Promise<string | null>;
  /** Alternative text of that picture, `null` when it shows none. */
  shownImageName(): Promise<string | null>;
  /** Text of the example shown in place of a missing image, `null` when none. */
  imageExample(): Promise<string | null>;
  /** What that example says on hover, `null` when it says nothing. */
  imageHint(): Promise<string | null>;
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
