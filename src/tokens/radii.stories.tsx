import type { Meta, StoryObj } from '@storybook/react-vite';
import { tokensWithPrefix } from './_docs/css-tokens';
import { stepOf, TokenPage, TokenSection, TokenSource, TokenValue } from './_docs/token-kit';

const radii = tokensWithPrefix('radius-');

/**
 * Chaque palier s'affiche avec sa vraie classe `rounded-*`, écrite en entier
 * pour que Tailwind la génère : c'est elle qui reçoit le coin squircle, pas un
 * `border-radius` posé en style inline.
 */
const ROUNDED: Record<string, string> = {
  xs: 'rounded-xs',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
  '4xl': 'rounded-4xl',
};

/** Les mêmes paliers dans chacun des deux styles de coin. */
const CORNER_STYLES = [
  { style: 'squircle', title: 'Style squircle (par défaut) : data-corner-style="squircle"' },
  { style: 'round', title: 'Style arrondi : data-corner-style="round"' },
] as const;

function RadiiPage() {
  return (
    <TokenPage
      title="Rayons"
      intro={
        <p>
          Un coin a deux réglages distincts. Sa <strong>valeur</strong> : les paliers <code>rounded-*</code>, dont le design
          system fixe <code>sm</code> à <code>xl</code> (les autres restent ceux de Tailwind). Son <strong>style</strong> :{' '}
          <code>squircle</code>, le coin lissé, par défaut, ou <code>round</code>, l&apos;arrondi classique, choisi par{' '}
          <code>data-corner-style</code> sur n&apos;importe quel élément. Un navigateur sans <code>corner-shape</code> garde
          l&apos;arrondi classique.
        </p>
      }
    >
      {CORNER_STYLES.map(({ style, title }) => (
        <TokenSection key={style} title={title}>
          <div data-corner-style={style} className="flex flex-wrap gap-6">
            {radii.map((token) => (
              <div key={token.name} className="flex w-32 flex-col gap-2">
                <div className={`size-24 border border-brand/40 bg-brand/15 ${ROUNDED[stepOf(token, 'radius-')] ?? ''}`} />
                <span className="text-sm font-medium">rounded-{stepOf(token, 'radius-')}</span>
                <TokenValue value={token.value} />
                <TokenSource token={token} />
              </div>
            ))}
          </div>
        </TokenSection>
      ))}
    </TokenPage>
  );
}

const meta = {
  title: 'Tokens/Rayons',
  component: RadiiPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof RadiiPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rayons: Story = {};
