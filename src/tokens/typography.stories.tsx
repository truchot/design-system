import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableCell, TableRow } from '../display/table';
import { cssTokens, tokensWithPrefix, toPixels } from './_docs/css-tokens';
import { stepOf, TokenName, TokenPage, TokenSection, TokenSource, TokenTable, TokenValue } from './_docs/token-kit';

const SAMPLE = 'Truchot — gérer ses formations, de la convention à l’audit Qualiopi';

/** `--text-sm` et son compagnon `--text-sm--line-height` ne font qu'un. */
const fontSizes = tokensWithPrefix('text-').filter(
  (token) => !token.name.includes('--') && !token.name.startsWith('text-shadow'),
);
const fontFamilies = tokensWithPrefix('font-').filter((token) => !token.name.startsWith('font-weight-'));
const fontWeights = tokensWithPrefix('font-weight-');
const trackings = tokensWithPrefix('tracking-');
const leadings = tokensWithPrefix('leading-');

function TypographyPage() {
  return (
    <TokenPage
      title="Typographie"
      intro={
        <p>
          Familles, tailles, graisses, interlettrage et interlignage, lus dans le thème Tailwind et ses surcharges
          du design system (<code>css/theme.css</code>). La police de marque est celle de l’application : elle
          la charge et la déclare dans <code>--font-family-brand</code>.
        </p>
      }
    >
      <TokenSection title="Familles">
        <TokenTable columns={['Rendu', 'Token', 'Valeur', 'Source']}>
          {fontFamilies.map((token) => (
            <TableRow key={token.name}>
              <TableCell className="text-lg whitespace-normal" style={{ fontFamily: token.value }}>
                {SAMPLE}
              </TableCell>
              <TableCell>
                <TokenName name={token.name} />
              </TableCell>
              <TableCell className="whitespace-normal">
                <TokenValue value={token.value} />
              </TableCell>
              <TableCell>
                <TokenSource token={token} />
              </TableCell>
            </TableRow>
          ))}
        </TokenTable>
      </TokenSection>

      <TokenSection title="Tailles" description={<p>Chaque taille porte son interlignage (<code>--text-*--line-height</code>).</p>}>
        <TokenTable columns={['Rendu', 'Token', 'Taille', 'Interlignage']}>
          {fontSizes.map((token) => {
            const lineHeight = cssTokens.get(`${token.name}--line-height`)?.value;
            const px = toPixels(token.value);
            return (
              <TableRow key={token.name}>
                <TableCell className="max-w-xl truncate" style={{ fontSize: token.value, lineHeight }}>
                  Truchot Design System
                </TableCell>
                <TableCell>
                  <TokenName name={token.name} />
                </TableCell>
                <TableCell>
                  <TokenValue value={px === undefined ? token.value : `${token.value} · ${px}px`} />
                </TableCell>
                <TableCell>
                  <TokenValue value={lineHeight ?? '—'} />
                </TableCell>
              </TableRow>
            );
          })}
        </TokenTable>
      </TokenSection>

      <TokenSection
        title="Graisses"
        description={<p>Une graisse absente de la police chargée est rendue avec la plus proche.</p>}
      >
        <TokenTable columns={['Rendu', 'Token', 'Valeur']}>
          {fontWeights.map((token) => {
            return (
              <TableRow key={token.name}>
                <TableCell className="text-lg" style={{ fontWeight: token.value }}>
                  Truchot Design System
                </TableCell>
                <TableCell>
                  <TokenName name={token.name} />
                </TableCell>
                <TableCell>
                  <TokenValue value={token.value} />
                </TableCell>
              </TableRow>
            );
          })}
        </TokenTable>
      </TokenSection>

      <TokenSection title="Interlettrage">
        <TokenTable columns={['Rendu', 'Token', 'Valeur']}>
          {trackings.map((token) => (
            <TableRow key={token.name}>
              <TableCell className="text-lg" style={{ letterSpacing: token.value }}>
                Truchot Design System
              </TableCell>
              <TableCell>
                <TokenName name={token.name} />
              </TableCell>
              <TableCell>
                <TokenValue value={token.value} />
              </TableCell>
            </TableRow>
          ))}
        </TokenTable>
      </TokenSection>

      <TokenSection title="Interlignage">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leadings.map((token) => (
            <div key={token.name} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
              <div className="flex items-baseline justify-between gap-2">
                <TokenName name={token.name} />
                <TokenValue value={token.value} />
              </div>
              <p className="text-sm" style={{ lineHeight: token.value }}>
                Les conventions se génèrent toutes seules, les preuves Qualiopi s’archivent au fil de l’eau et les
                programmes deviennent des modèles.
              </p>
              <span className="text-xs text-muted-foreground">leading-{stepOf(token, 'leading-')}</span>
            </div>
          ))}
        </div>
      </TokenSection>
    </TokenPage>
  );
}

const meta = {
  title: 'Tokens/Typographie',
  component: TypographyPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof TypographyPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Typographie: Story = {};
