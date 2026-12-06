import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableCell, TableRow } from '../display/table';
import { tokensWithPrefix } from './_docs/css-tokens';
import { stepOf, TokenName, TokenPage, TokenSection, TokenSource, TokenTable, TokenValue } from './_docs/token-kit';

const blurs = tokensWithPrefix('blur-');
const perspectives = tokensWithPrefix('perspective-');
const aspects = tokensWithPrefix('aspect-');

function EffectsPage() {
  return (
    <TokenPage
      title="Effets"
      intro={<p>Flous (<code>blur-*</code>, <code>backdrop-blur-*</code>), perspectives 3D et proportions d’image.</p>}
    >
      <TokenSection title="Flous">
        <div className="flex flex-wrap gap-6">
          {blurs.map((token) => (
            <div key={token.name} className="flex w-28 flex-col gap-2">
              <div className="flex size-24 items-center justify-center overflow-hidden rounded-lg bg-card">
                <span className="size-12 rounded-full bg-brand" style={{ filter: `blur(${token.value})` }} />
              </div>
              <span className="text-sm font-medium">blur-{stepOf(token, 'blur-')}</span>
              <TokenValue value={token.value} />
              <TokenSource token={token} />
            </div>
          ))}
        </div>
      </TokenSection>

      <TokenSection title="Perspectives" description={<p>Distance de l’observateur pour les transformations 3D.</p>}>
        <div className="flex flex-wrap gap-6">
          {perspectives.map((token) => (
            <div key={token.name} className="flex w-32 flex-col gap-2">
              <div className="flex h-24 items-center justify-center" style={{ perspective: token.value }}>
                <span className="block size-16 rounded-md bg-brand/70" style={{ transform: 'rotateY(45deg)' }} />
              </div>
              <span className="text-sm font-medium">perspective-{stepOf(token, 'perspective-')}</span>
              <TokenValue value={token.value} />
              <TokenSource token={token} />
            </div>
          ))}
        </div>
      </TokenSection>

      <TokenSection title="Proportions">
        <TokenTable columns={['Rendu', 'Token', 'Valeur', 'Source']}>
          {aspects.map((token) => (
            <TableRow key={token.name}>
              <TableCell>
                <span className="block w-40 rounded-md bg-brand/15" style={{ aspectRatio: token.value }} />
              </TableCell>
              <TableCell>
                <TokenName name={token.name} />
              </TableCell>
              <TableCell>
                <TokenValue value={token.value} />
              </TableCell>
              <TableCell>
                <TokenSource token={token} />
              </TableCell>
            </TableRow>
          ))}
        </TokenTable>
      </TokenSection>
    </TokenPage>
  );
}

const meta = {
  title: 'Tokens/Effets',
  component: EffectsPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof EffectsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Effets: Story = {};
