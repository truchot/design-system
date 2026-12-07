import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableCell, TableRow } from '../display/table';
import { tokensWithPrefix, toPixels } from './_docs/css-tokens';
import { stepOf, TokenName, TokenPage, TokenSection, TokenSource, TokenTable, TokenValue } from './_docs/token-kit';

/** Ce que chaque seuil vise, à titre indicatif : le CSS n'en dit rien. */
const TARGETS: Record<string, string> = {
  sm: 'Smartphone paysage',
  md: 'Tablette portrait',
  lg: 'Tablette paysage, petit portable',
  xl: 'Ordinateur',
  '2xl': 'Grand écran',
};

const breakpoints = tokensWithPrefix('breakpoint-');
const widest = Math.max(...breakpoints.map((token) => toPixels(token.value) ?? 0));

function BreakpointsPage() {
  return (
    <TokenPage
      title="Breakpoints"
      intro={
        <p>
          Seuils du responsive, en <code>min-width</code> : on écrit pour le mobile, puis <code>sm:</code>,{' '}
          <code>md:</code>… ajoutent ce qui change au-delà de chaque seuil.
        </p>
      }
    >
      <TokenSection title="Seuils">
        <TokenTable columns={['Préfixe', 'Seuil', 'Token', 'Valeur', 'Cible', 'Source']}>
          {breakpoints.map((token) => {
            const px = toPixels(token.value);
            const step = stepOf(token, 'breakpoint-');
            return (
              <TableRow key={token.name}>
                <TableCell>
                  <code className="font-mono text-sm font-semibold">{step}:</code>
                </TableCell>
                <TableCell className="w-full min-w-48">
                  <span
                    className="flex h-6 items-center justify-end rounded-xs bg-brand/15 px-2 text-xs text-brand-strong"
                    style={{ width: px ? `${(px / widest) * 100}%` : undefined }}
                  >
                    {px ? `${px}px` : token.value}
                  </span>
                </TableCell>
                <TableCell>
                  <TokenName name={token.name} />
                </TableCell>
                <TableCell>
                  <TokenValue value={token.value} />
                </TableCell>
                <TableCell className="text-sm">{TARGETS[step] ?? '—'}</TableCell>
                <TableCell>
                  <TokenSource token={token} />
                </TableCell>
              </TableRow>
            );
          })}
        </TokenTable>
      </TokenSection>
    </TokenPage>
  );
}

const meta = {
  title: 'Tokens/Breakpoints',
  component: BreakpointsPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof BreakpointsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Breakpoints: Story = {};
