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

function RadiiPage() {
  return (
    <TokenPage
      title="Rayons"
      intro={
        <p>
          Arrondis des angles (<code>rounded-*</code>). Le design system fixe les paliers <code>sm</code> à <code>xl</code> ; les
          autres restent ceux de Tailwind. Les coins sont des squircles (<code>corner-shape: squircle</code>, voir{' '}
          <code>css/smooth-corners.cjs</code>) là où le navigateur les connaît, des arrondis classiques ailleurs.
        </p>
      }
    >
      <TokenSection title="Paliers">
        <div className="flex flex-wrap gap-6">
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
