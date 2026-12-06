/**
 * Mise en page commune des pages « Tokens » de Storybook.
 *
 * Construite avec le design system lui-même (Table, StatusPill) : ces pages en
 * sont aussi une démonstration.
 */
import type { ReactNode } from 'react';
import { StatusPill } from '../../display/status-pill';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../../display/table';
import type { CssToken } from './css-tokens';

export function TokenPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div className="flex max-w-6xl flex-col gap-12 text-foreground">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">{title}</h1>
        <div className="max-w-3xl text-sm text-muted-foreground">{intro}</div>
      </header>
      {children}
    </div>
  );
}

export function TokenSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        {description && <div className="max-w-3xl text-sm text-muted-foreground">{description}</div>}
      </div>
      {children}
    </section>
  );
}

/** Tableau de tokens : une colonne d'aperçu, puis les colonnes passées. */
export function TokenTable({ columns, children }: { columns: string[]; children: ReactNode }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column}>{column}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>{children}</TableBody>
    </Table>
  );
}

export function TokenName({ name }: { name: string }) {
  return <code className="font-mono text-xs whitespace-nowrap">--{name}</code>;
}

export function TokenValue({ value }: { value: ReactNode }) {
  return <code className="font-mono text-xs break-all text-muted-foreground">{value}</code>;
}

/** Qui fixe la valeur : le design system ou le défaut de Tailwind ; la feuille en infobulle. */
export function TokenSource({ token }: { token: CssToken }) {
  return (
    <StatusPill
      // Dans une carte en colonne, la pastille garde sa largeur au lieu de s'étirer.
      className="self-start"
      tone={token.source === 'owlic' ? 'brand' : 'neutral'}
      label={token.source === 'owlic' ? 'Design system' : 'Tailwind'}
      tooltip={token.file}
    />
  );
}

/** Nom court d'un token d'échelle : `shadow-md` → `md`. */
export function stepOf(token: CssToken, prefix: string): string {
  return token.name.slice(prefix.length);
}
