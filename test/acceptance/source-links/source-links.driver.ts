// Layer 3 — the protocol-driver port of the sources cited by a card.

export interface Source {
  name: string;
  href: string;
}

export interface ShownSource extends Source {
  /** `target="_blank"` with `rel` holding `noopener` and `noreferrer`. */
  opensInANewTabWithoutOpener: boolean;
}

export interface SourceLinksDriver {
  show(sources: Source[]): Promise<void>;
  links(): Promise<ShownSource[]>;
  /** Inline padding of the link, in `--spacing` units; null when it cannot be read. */
  inlinePaddingInSpacingUnits(name: string): Promise<number | null>;
  /** OKLCH lightness of the link's background at rest and on hover, from the design tokens. */
  backgroundLightness(name: string): Promise<{ rest: number | null; hover: number | null }>;
  /** Scale of the link while pressed (`:active`); null when it does not move. */
  pressedScale(name: string): Promise<number | null>;
  /** Scale of the design system's Button while pressed. */
  buttonPressedScale(): Promise<number | null>;
  close(): Promise<void>;
}
