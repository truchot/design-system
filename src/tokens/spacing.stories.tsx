import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableCell, TableRow } from '../display/table';
import { cssTokens, tokensWithPrefix, toPixels } from './_docs/css-tokens';
import { stepOf, TokenName, TokenPage, TokenSection, TokenSource, TokenTable, TokenValue } from './_docs/token-kit';

/**
 * Tailwind 4 ne déclare qu'une unité, `--spacing` : `p-4` vaut
 * `calc(var(--spacing) * 4)`, et tout multiple est permis. Ces paliers sont
 * ceux de l'échelle historique, que l'application emploie.
 */
const STEPS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96];

const base = cssTokens.get('spacing');
const basePx = base ? toPixels(base.value) : undefined;
const containers = tokensWithPrefix('container-');
const widestContainer = Math.max(...containers.map((token) => toPixels(token.value) ?? 0));

function SpacingPage() {
  return (
    <TokenPage
      title="Espacements"
      intro={
        <p>
          Marges, retraits et écarts (<code>p-*</code>, <code>m-*</code>, <code>gap-*</code>, <code>space-*</code>)
          dérivent tous d’une seule unité ; les largeurs de conteneur (<code>max-w-*</code>) ont leur propre échelle.
        </p>
      }
    >
      <TokenSection title="Unité">
        {base && (
          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-4">
            <TokenName name={base.name} />
            <TokenValue value={basePx === undefined ? base.value : `${base.value} · ${basePx}px`} />
            <TokenSource token={base} />
          </div>
        )}
      </TokenSection>

      <TokenSection title="Échelle" description={<p>Palier <code>n</code> = <code>calc(var(--spacing) * n)</code>.</p>}>
        <TokenTable columns={['Palier', 'Rendu', 'Valeur']}>
          {base && (
            <TableRow>
              <TableCell>
                <code className="font-mono text-xs font-semibold">px</code>
              </TableCell>
              <TableCell>
                <span className="block h-4 bg-brand" style={{ width: '1px' }} />
              </TableCell>
              <TableCell>
                <TokenValue value="1px" />
              </TableCell>
            </TableRow>
          )}
          {base &&
            STEPS.map((step) => (
              <TableRow key={step}>
                <TableCell>
                  <code className="font-mono text-xs font-semibold">{step}</code>
                </TableCell>
                <TableCell className="w-full">
                  <span className="block h-4 rounded-xs bg-brand" style={{ width: `calc(${base.value} * ${step})` }} />
                </TableCell>
                <TableCell>
                  <TokenValue value={basePx === undefined ? `${step} × ${base.value}` : `${step * basePx}px`} />
                </TableCell>
              </TableRow>
            ))}
        </TokenTable>
      </TokenSection>

      <TokenSection title="Conteneurs" description={<p>Largeurs maximales nommées : <code>max-w-md</code>, <code>w-xl</code>…</p>}>
        <TokenTable columns={['Token', 'Rendu', 'Valeur']}>
          {containers.map((token) => {
            const px = toPixels(token.value);
            return (
              <TableRow key={token.name}>
                <TableCell>
                  <TokenName name={token.name} />
                </TableCell>
                <TableCell className="w-full">
                  <span
                    className="flex h-6 items-center justify-end rounded-xs bg-brand/15 px-2 text-xs text-brand-strong"
                    style={{ width: px ? `${(px / widestContainer) * 100}%` : undefined }}
                  >
                    {stepOf(token, 'container-')}
                  </span>
                </TableCell>
                <TableCell>
                  <TokenValue value={px === undefined ? token.value : `${token.value} · ${px}px`} />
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
  title: 'Tokens/Espacements',
  component: SpacingPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SpacingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Espacements: Story = {};
