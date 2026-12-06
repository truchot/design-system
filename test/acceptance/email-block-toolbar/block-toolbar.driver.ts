// Layer 3 — the protocol-driver port of the e-mail editor's block toolbar.

/** A block of the e-mail as the writer sees it. */
export type EmailBlock =
  | { type: 'paragraph' | 'heading' | 'button'; text: string }
  /** A list, one text per item. */
  | { type: 'bullet-list' | 'numbered-list'; items: string[] };

/**
 * What the e-mail being written allows: a newsletter takes any `https` address
 * for a button (and images when they can be uploaded); a system e-mail whose
 * template has no link variable has no address to give a button.
 */
export type EmailKind = 'newsletter' | 'newsletter-with-images' | 'system-email-without-link';

export interface EmailBlockToolbarDriver {
  open(blocks: EmailBlock[], kind: EmailKind): Promise<void>;
  /** Labels of the block types offered by the block selector. */
  blockTypes(): Promise<string[]>;
  /** Label of the type the block selector shows for the block under the caret, `null` when it is not shown. */
  activeBlockType(): Promise<string | null>;
  /** Accessible names of every tool shown in the toolbar. */
  toolbarTools(): Promise<string[]>;
  /** Picks a type in the block selector; `false` when the selector does not offer it. */
  chooseBlockType(label: string): Promise<boolean>;
  /** Text proposed for the button being made, `null` when no button form is open. */
  buttonFormText(): Promise<string | null>;
  /** Gives the link and confirms the button form; `false` when no form is open. */
  confirmButtonForm(href: string): Promise<boolean>;
  /** Cancels the button form; `false` when no form is open. */
  cancelButtonForm(): Promise<boolean>;
  /** Target of the button reading this text, `null` when there is none. */
  buttonLink(text: string): Promise<string | null>;
  /** Puts the caret at the end of the block reading this text; `false` when no block reads it. */
  writeIn(text: string): Promise<boolean>;
  toolbarSegments(): Promise<string[]>;
  canMove(direction: 'up' | 'down'): Promise<boolean>;
  move(direction: 'up' | 'down'): Promise<void>;
  chooseInBlockMenu(label: string): Promise<void>;
  /** Labels of the formatting tools kept behind the « more » chevron. */
  moreFormattingTools(): Promise<string[]>;
  blocks(): Promise<EmailBlock[]>;
  close(): Promise<void>;
}
