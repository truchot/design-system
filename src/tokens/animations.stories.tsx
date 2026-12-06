import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableCell, TableRow } from '../display/table';
import { tokensWithPrefix } from './_docs/css-tokens';
import { stepOf, TokenName, TokenPage, TokenSection, TokenSource, TokenTable, TokenValue } from './_docs/token-kit';

/**
 * Tailwind n'émet les `@keyframes` d'une animation que si sa classe apparaît en
 * toutes lettres dans le code. Cette table l'y fait apparaître ; une animation
 * future absente d'ici s'affiche, mais immobile.
 */
const ANIMATION_CLASS: Record<string, string> = {
  spin: 'animate-spin',
  ping: 'animate-ping',
  pulse: 'animate-pulse',
  bounce: 'animate-bounce',
};

const easings = tokensWithPrefix('ease-');
const animations = tokensWithPrefix('animate-');
const transitionDefaults = tokensWithPrefix('default-transition-');

function EasingTrack({ easing }: { easing: string }) {
  return (
    <div className="relative h-8 w-full min-w-64 overflow-hidden rounded-md bg-muted">
      <span
        className="absolute top-1 left-1 size-6 rounded-sm bg-brand"
        style={{ animation: `token-ease-slide 1.6s ${easing} infinite alternate` }}
      />
    </div>
  );
}

function Replay({ children }: { children: (key: number) => ReactNode }) {
  const [key, setKey] = useState(0);
  return (
    <button
      type="button"
      onClick={() => setKey((k) => k + 1)}
      className="rounded-md border border-border bg-card px-3 py-2 text-sm"
    >
      {children(key)}
    </button>
  );
}

function AnimationsPage() {
  return (
    <TokenPage
      title="Animations"
      intro={
        <p>
          Courbes d’accélération (<code>ease-*</code>), animations prêtes à l’emploi (<code>animate-*</code>) et
          valeurs par défaut des transitions (<code>transition</code>).
        </p>
      }
    >
      <style>{`@keyframes token-ease-slide { from { left: 0.25rem; } to { left: calc(100% - 1.75rem); } }`}</style>

      <TokenSection title="Courbes d’accélération">
        <TokenTable columns={['Rendu', 'Token', 'Valeur', 'Source']}>
          {easings.map((token) => (
            <TableRow key={token.name}>
              <TableCell className="w-full">
                <EasingTrack easing={token.value} />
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

      <TokenSection title="Animations">
        <TokenTable columns={['Rendu', 'Token', 'Valeur', 'Source']}>
          {animations.map((token) => {
            const step = stepOf(token, 'animate-');
            return (
              <TableRow key={token.name}>
                <TableCell>
                  <span
                    className={`block size-8 rounded-md bg-brand ${ANIMATION_CLASS[step] ?? ''}`}
                    aria-hidden="true"
                  />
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
            );
          })}
        </TokenTable>
      </TokenSection>

      <TokenSection
        title="Animation du design system"
        description={
          <p>
            <code>animate-wiggle</code> (<code>css/animations.css</code>) est une classe, sans variable : une secousse
            horizontale d’une demi-seconde. Aucun composant ne l’emploie aujourd’hui.
          </p>
        }
      >
        <div>
          <Replay>{(key) => <span key={key} className="animate-wiggle inline-block">Rejouer animate-wiggle</span>}</Replay>
        </div>
      </TokenSection>

      <TokenSection
        title="Transitions par défaut"
        description={<p>Ce que prend <code>transition</code> quand ni durée ni courbe ne sont précisées.</p>}
      >
        <TokenTable columns={['Token', 'Valeur', 'Source']}>
          {transitionDefaults.map((token) => (
            <TableRow key={token.name}>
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
  title: 'Tokens/Animations',
  component: AnimationsPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof AnimationsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Animations: Story = {};
