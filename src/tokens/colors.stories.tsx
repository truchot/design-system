import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableCell, TableRow } from '../display/table';
import { cssTokens, type CssToken } from './_docs/css-tokens';
import { TokenName, TokenPage, TokenSection, TokenSource, TokenTable, TokenValue } from './_docs/token-kit';

/**
 * Familles de couleurs sémantiques, dans l'ordre de lecture de la page. Un
 * token qui n'entre dans aucune famille tombe dans « Autres » : la page ne
 * peut pas en cacher un.
 */
const SEMANTIC_GROUPS: { title: string; match: RegExp }[] = [
  { title: 'Surfaces et texte', match: /^(background|surface-alt|foreground|card|popover)(-|$)/ },
  { title: 'Actions', match: /^(primary|secondary|muted|accent)(-|$)/ },
  { title: 'Statuts', match: /^(destructive|success|warning|info|brand)(-|$)/ },
  { title: 'Traits et focus', match: /^(border|border-strong|input|ring)$/ },
  { title: 'Barre latérale', match: /^sidebar(-|$)/ },
  { title: 'Graphiques', match: /^chart-/ },
  { title: 'Étoiles de notation', match: /^star-/ },
];

/** Tokens de `:root` qui ne sont pas des couleurs : rayons et ombres ont leur page. */
const NOT_A_COLOR = /^(radius|shadow)(-|$)/;

const PALETTE_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

/** Primitives : valeurs brutes (`--neutral-150`, `--amber-600`), lues par les seuls thèmes. */
const PRIMITIVE = /^(neutral|amber|blue|red)-(\d+)$/;

const semanticTokens = [...cssTokens.values()].filter(
  (token) =>
    token.file === 'css/tokens.css' &&
    !token.name.startsWith('color-') &&
    !PRIMITIVE.test(token.name) &&
    !NOT_A_COLOR.test(token.name),
);

const primitiveFamilies = ['neutral', 'amber', 'blue', 'red'].map((family) => ({
  family,
  tokens: [...cssTokens.values()]
    .filter((token) => PRIMITIVE.exec(token.name)?.[1] === family)
    .sort((a, b) => Number(PRIMITIVE.exec(a.name)?.[2]) - Number(PRIMITIVE.exec(b.name)?.[2])),
}));

/** `success-foreground`, `success-strong` → `success` : regroupe un ton et ses variantes. */
const familyOf = (name: string) => name.replace(/-(foreground|strong|dark)$/, '');

function groupSemanticTokens() {
  const groups = SEMANTIC_GROUPS.map((group) => ({ title: group.title, tokens: [] as CssToken[] }));
  const others: CssToken[] = [];
  for (const token of semanticTokens) {
    const index = SEMANTIC_GROUPS.findIndex((group) => group.match.test(token.name));
    (index === -1 ? others : groups[index].tokens).push(token);
  }
  if (others.length > 0) groups.push({ title: 'Autres', tokens: others });

  // Un ton et ses variantes côte à côte, dans l'ordre où le ton apparaît.
  for (const group of groups) {
    const firstSeen = new Map<string, number>();
    group.tokens.forEach((token, i) => {
      if (!firstSeen.has(familyOf(token.name))) firstSeen.set(familyOf(token.name), i);
    });
    group.tokens.sort((a, b) => (firstSeen.get(familyOf(a.name)) ?? 0) - (firstSeen.get(familyOf(b.name)) ?? 0));
  }
  return groups.filter((group) => group.tokens.length > 0);
}

// `--color-chart-1` a la forme d'une nuance sans en être une : seuls les
// paliers 50 à 950 désignent une palette.
const paletteFamilies = [
  ...new Set(
    [...cssTokens.values()]
      .map((token) => /^color-([a-z]+)-(\d+)$/.exec(token.name))
      .filter((match): match is RegExpExecArray => match !== null && PALETTE_STEPS.includes(match[2]))
      .map((match) => match[1]),
  ),
];
const owlicFamilies = paletteFamilies.filter((family) =>
  PALETTE_STEPS.some((step) => cssTokens.get(`color-${family}-${step}`)?.source === 'owlic'),
);
const tailwindFamilies = paletteFamilies.filter((family) => !owlicFamilies.includes(family));

/** Fond du thème sombre, pour y poser ses propres pastilles. */
const darkBackground = cssTokens.get('background')?.dark ?? 'black';

function Swatch({ color, size = 'size-9' }: { color: string; size?: string }) {
  return <span className={`block shrink-0 rounded-md border border-border ${size}`} style={{ background: color }} />;
}

function SemanticRow({ token }: { token: CssToken }) {
  const utility = cssTokens.has(`color-${token.name}`);
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          <Swatch color={token.value} />
          <span className="rounded-md p-1" style={{ background: darkBackground }}>
            <Swatch color={token.dark ?? token.value} size="size-7" />
          </span>
        </div>
      </TableCell>
      <TableCell>
        <TokenName name={token.name} />
      </TableCell>
      <TableCell>
        <TokenValue value={token.value} />
      </TableCell>
      <TableCell>
        <TokenValue value={token.dark ?? '= clair'} />
      </TableCell>
      <TableCell>
        {utility ? <TokenValue value={`bg-${token.name}, text-${token.name}…`} /> : <TokenValue value={`var(--${token.name})`} />}
      </TableCell>
    </TableRow>
  );
}

function PaletteRow({ family, compact = false }: { family: string; compact?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-medium capitalize">{family}</h3>
      <div className="flex flex-wrap gap-2">
        {PALETTE_STEPS.map((step) => {
          const token = cssTokens.get(`color-${family}-${step}`);
          if (!token) return null;
          return (
            <div key={step} className="flex w-16 flex-col gap-1" title={`--${token.name}: ${token.value}`}>
              <Swatch color={token.value} size={compact ? 'h-8 w-16' : 'h-14 w-16'} />
              <span className="text-xs font-medium">{step}</span>
              {!compact && <TokenSource token={token} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PrimitiveRow({ family, tokens }: { family: string; tokens: CssToken[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-medium capitalize">{family}</h3>
      <div className="flex flex-wrap gap-2">
        {tokens.map((token) => (
          <div key={token.name} className="flex w-16 flex-col gap-1" title={`--${token.name}: ${token.value}`}>
            <Swatch color={token.value} size="h-14 w-16" />
            <span className="text-xs font-medium">{token.name.replace(`${family}-`, '')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ColorsPage() {
  return (
    <TokenPage
      title="Couleurs"
      intro={
        <p>
          Lues dans le CSS compilé (<code>css/tokens.css</code>, <code>css/theme.css</code> et le thème de
          Tailwind) : ce qui s’affiche ici est ce que l’application rend.
        </p>
      }
    >
      <TokenSection
        title="Couleurs sémantiques"
        description={
          <p>
            Ce que les composants consomment. Chaque ligne montre le thème clair puis le thème sombre, posé sur
            son propre fond. Le thème sombre est déclaré mais l’application ne l’active nulle part.
          </p>
        }
      >
        {groupSemanticTokens().map((group) => (
          <div key={group.title} className="flex flex-col gap-2">
            <h3 className="text-base font-medium">{group.title}</h3>
            <TokenTable columns={['Aperçu', 'Token', 'Clair', 'Sombre', 'Utilisation']}>
              {group.tokens.map((token) => (
                <SemanticRow key={token.name} token={token} />
              ))}
            </TokenTable>
          </div>
        ))}
      </TokenSection>

      <TokenSection
        title="Primitives"
        description={
          <p>
            Les valeurs brutes. Seuls les thèmes les lisent (<code>:root, .light</code> et <code>.dark</code> dans{' '}
            <code>css/tokens.css</code>, ou le thème d’une application) ; un composant lit toujours une couleur
            sémantique.
          </p>
        }
      >
        {primitiveFamilies.map(({ family, tokens }) => (
          <PrimitiveRow key={family} family={family} tokens={tokens} />
        ))}
      </TokenSection>

      <TokenSection
        title="Palettes du design system"
        description={
          <p>
            Nuances redéfinies par le design system, d’où partent les couleurs sémantiques. Une nuance marquée « Tailwind »
            n’a pas été redéfinie : elle garde la teinte par défaut de Tailwind, qui n’est pas celle du design system.
          </p>
        }
      >
        {owlicFamilies.map((family) => (
          <PaletteRow key={family} family={family} />
        ))}
      </TokenSection>

      <TokenSection
        title="Autres palettes Tailwind"
        description={
          <p>
            Compilées et disponibles en utilitaires (<code>bg-blue-500</code>…), mais hors design system : les
            employer contourne les couleurs sémantiques ci-dessus.
          </p>
        }
      >
        {tailwindFamilies.map((family) => (
          <PaletteRow key={family} family={family} compact />
        ))}
        <div className="flex gap-4">
          {['color-black', 'color-white'].map((name) => {
            const token = cssTokens.get(name);
            if (!token) return null;
            return (
              <div key={name} className="flex items-center gap-2">
                <Swatch color={token.value} />
                <TokenName name={name} />
              </div>
            );
          })}
        </div>
      </TokenSection>
    </TokenPage>
  );
}

const meta = {
  title: 'Tokens/Couleurs',
  component: ColorsPage,
  parameters: { layout: 'padded' },
  // La page montre déjà chaque token en clair et en sombre : en côte à côte, ses
  // tableaux, coupés en deux moitiés trop étroites, débordaient et cachaient la
  // colonne des pastilles. Elle s'affiche donc toujours sur une seule largeur.
  globals: { theme: 'light' },
} satisfies Meta<typeof ColorsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Couleurs: Story = {};
