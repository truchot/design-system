// Layer 3 — the protocol-driver port of the « outil manquant » callout.

/** A screen width: below the design system's `sm` breakpoint (640px) or above it. */
export type Viewport = 'mobile' | 'desktop';

/** Where the button sits relative to the title and description. */
export type ButtonPlacement = 'below' | 'beside';

export interface ToolRequestCalloutDriver {
  show(): Promise<void>;
  title(): Promise<string | null>;
  buttonLabel(): Promise<string | null>;
  /** Presses the button; true when the request was opened. */
  pressButton(): Promise<boolean>;
  /** Placement of the button at that width; null when it cannot be read. */
  buttonPlacement(viewport: Viewport): Promise<ButtonPlacement | null>;
  close(): Promise<void>;
}
