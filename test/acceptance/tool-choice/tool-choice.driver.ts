// Layer 3 — the protocol-driver port of the tool choice: the cards a person
// picks a tool from (signature, attendance…), and the empty state above them.

export interface ToolOffered {
  key: string;
  label: string;
  url: string;
}

export interface ToolChoiceDriver {
  /** Shows the cards for these tools, the given one chosen ('' for none). */
  showCards(tools: ToolOffered[], chosen: string): Promise<void>;
  /** The labels of the cards, in order. */
  cards(): Promise<string[]>;
  /** Whether a card's checkbox is named, for assistive technologies, by exactly this name. */
  hasCardNamed(name: string): Promise<boolean>;
  /** The label of the chosen card, if any. */
  chosen(): Promise<string | null>;
  /** Clicks a card; returns the key it reported, '' for « none », null when nothing was reported. */
  click(label: string): Promise<string | null>;
  /** Shows the empty state with this title and description. */
  showEmptyState(title: string, description: string): Promise<void>;
  /** What the empty state shows: its title, its description, and whether the writing mascot is there. */
  emptyState(): Promise<{ title: string | null; description: string | null; mascot: boolean }>;
  close(): Promise<void>;
}
