import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { tokensWithPrefix, type CssToken } from './_docs/css-tokens';
import { stepOf, TokenName, TokenPage, TokenSection, TokenSource, TokenValue } from './_docs/token-kit';

/** Chaque famille d'ombre, son utilitaire et la propriété CSS qu'elle alimente. */
const FAMILIES: {
  title: string;
  prefix: string;
  utility: string;
  style: (value: string) => CSSProperties;
  sample: 'box' | 'shape' | 'text';
}[] = [
  { title: 'Ombres portées', prefix: 'shadow-', utility: 'shadow', style: (v) => ({ boxShadow: v }), sample: 'box' },
  { title: 'Ombres internes', prefix: 'inset-shadow-', utility: 'inset-shadow', style: (v) => ({ boxShadow: v }), sample: 'box' },
  {
    title: 'Ombres de forme',
    prefix: 'drop-shadow-',
    utility: 'drop-shadow',
    style: (v) => ({ filter: `drop-shadow(${v})` }),
    sample: 'shape',
  },
  { title: 'Ombres de texte', prefix: 'text-shadow-', utility: 'text-shadow', style: (v) => ({ textShadow: v }), sample: 'text' },
];

function Sample({ token, family }: { token: CssToken; family: (typeof FAMILIES)[number] }) {
  const style = family.style(token.value);
  if (family.sample === 'text') {
    return (
      <span className="text-3xl font-semibold" style={style}>
        Truchot
      </span>
    );
  }
  if (family.sample === 'shape') {
    // Une forme non rectangulaire : drop-shadow suit le contour, pas la boîte.
    return (
      <svg viewBox="0 0 24 24" className="size-16 text-brand" style={style} aria-hidden="true">
        <path fill="currentColor" d="M12 2l2.9 6.9L22 9.6l-5.4 4.8L18.2 22 12 18.3 5.8 22l1.6-7.6L2 9.6l7.1-.7z" />
      </svg>
    );
  }
  return <div className="h-20 w-32 rounded-lg bg-card" style={style} />;
}

/** Ombres nommées par rôle : ce que lit un composant. */
const ROLES = [
  { name: 'raised', use: 'Carte posée sur la page', className: 'shadow-(--shadow-raised)' },
  { name: 'overlay', use: 'Menu et fenêtre au-dessus de la page', className: 'shadow-(--shadow-overlay)' },
] as const;

/** `shadow-1`, `shadow-raised` : primitives et rôles de tokens.css, montrés à part des paliers de Tailwind. */
const DESIGN_SYSTEM_SHADOW = /^shadow-(\d+|raised|overlay)$/;

function ShadowsPage() {
  const roleTokens = new Map(tokensWithPrefix('shadow-').map((token) => [token.name, token]));
  return (
    <TokenPage
      title="Ombres"
      intro={<p>Élévation des surfaces (boîtes), des formes (contours) et du texte.</p>}
    >
      <TokenSection title="Rôles : ce que lit un composant">
        <p className="text-sm text-muted-foreground">
          Un composant écrit <code>shadow-(--shadow-overlay)</code>, pas <code>shadow-lg</code>. Chaque rôle pointe sur
          une primitive, <code>--shadow-1</code> à <code>--shadow-3</code>.
        </p>
        <div className="flex flex-wrap gap-8 rounded-lg bg-background p-6">
          {ROLES.map(({ name, use, className }) => (
            <div key={name} className="flex w-48 flex-col gap-2">
              <div className="flex h-24 items-center justify-center">
                <div className={`h-20 w-32 rounded-lg bg-card ${className}`} />
              </div>
              <TokenName name={`shadow-${name}`} />
              <span className="text-sm text-muted-foreground">{use}</span>
              <TokenValue value={roleTokens.get(`shadow-${name}`)?.value ?? ''} />
            </div>
          ))}
        </div>
      </TokenSection>
      {FAMILIES.map((family) => {
        const tokens = tokensWithPrefix(family.prefix).filter((token) => !DESIGN_SYSTEM_SHADOW.test(token.name));
        if (tokens.length === 0) return null;
        return (
          <TokenSection key={family.prefix} title={family.title}>
            <div className="flex flex-wrap gap-8 rounded-lg bg-background p-6">
              {tokens.map((token) => (
                <div key={token.name} className="flex w-40 flex-col gap-2">
                  <div className="flex h-24 items-center justify-center">
                    <Sample token={token} family={family} />
                  </div>
                  <span className="text-sm font-medium">
                    {family.utility}-{stepOf(token, family.prefix)}
                  </span>
                  <TokenValue value={token.value} />
                  <TokenSource token={token} />
                </div>
              ))}
            </div>
          </TokenSection>
        );
      })}
    </TokenPage>
  );
}

const meta = {
  title: 'Tokens/Ombres',
  component: ShadowsPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ShadowsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ombres: Story = {};
