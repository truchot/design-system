import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { ArrowRight, Bell, Bold, Info, Italic, Plus, Trash, Underline } from '../icons';
import { Button, ButtonCircleIcon } from '../primitives/button';
import { Badge } from '../primitives/badge';
import { Input } from '../primitives/input';
import { Checkbox } from '../primitives/checkbox';
import { Switch } from '../primitives/switch';
import { Toggle } from '../primitives/toggle';
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group';
import { RadioGroup, RadioGroupItem } from '../primitives/radio-group';
import { Progress } from '../primitives/progress';
import { LoadingSpinner } from '../primitives/loading-spinner';
import { Skeleton } from '../primitives/skeleton';
import { Avatar } from '../primitives/avatar';
import { Label } from '../primitives/label';
import { Textarea } from '../primitives/textarea';
import { StatusPill } from '../display/status-pill';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../display/tabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../display/card';
import { Alert, AlertTitle, AlertDescription } from '../display/alert';
import { Callout } from '../feedback/callout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../display/table';
import {
  DEFAULT_THEME,
  THEME_BRANDS,
  THEME_FONTS,
  THEME_RADII,
  themeCss,
  themeFromGlobals,
  themeTokens,
  type ThemeSettings,
} from './_docs/theme-builder';

/**
 * Le theme builder : trois réglages qui changent chacun la plupart des
 * composants. Les mêmes réglages sont dans la barre d'outils (Marque, Arrondi,
 * Police) et s'appliquent à toutes les stories ; cette page les montre sur un
 * échantillon de chaque niveau, en clair et en sombre côte à côte, et donne le
 * CSS à poser dans une application.
 */
const meta: Meta = {
  title: 'Tokens/Theme builder',
  parameters: { layout: 'fullscreen' },
  // Chaque tuile montre déjà ses deux modes : la page elle-même reste claire.
  globals: { theme: 'light' },
};

export default meta;

/* ---------- Panneau de réglages ---------- */

function Settings({ value, onChange }: { value: ThemeSettings; onChange: (next: Partial<ThemeSettings>) => void }) {
  const { checks } = themeTokens(value);
  return (
    <div className="sticky top-0 z-10 grid gap-x-8 gap-y-4 border-b border-border bg-surface-alt px-6 py-4 md:grid-cols-3">
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-semibold">Couleur de marque</legend>
        <div className="flex flex-wrap items-center gap-2">
          {THEME_BRANDS.map((brand) => (
            <button
              key={brand.value}
              type="button"
              title={brand.title}
              aria-label={brand.title}
              aria-pressed={value.brand.toLowerCase() === brand.value}
              onClick={() => onChange({ brand: brand.value })}
              className="size-8 cursor-pointer rounded-full border-2 border-background ring-1 ring-border aria-pressed:ring-2 aria-pressed:ring-foreground"
              style={{ backgroundColor: brand.value }}
            />
          ))}
          <label className="ms-1 inline-flex items-center gap-2 text-sm text-muted-foreground">
            Autre
            <input
              type="color"
              value={value.brand}
              onChange={(event) => onChange({ brand: event.target.value })}
              className="h-8 w-10 cursor-pointer rounded-sm border border-border bg-background p-0.5"
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          {checks.map((check) => (
            <span key={check.label} className="me-3 inline-block">
              {check.label} :{' '}
              {[check.light, check.dark].map((ratio, index) => (
                <b
                  key={index}
                  className={ratio >= check.min ? 'text-success-strong' : 'text-destructive-strong'}
                >
                  {index ? ' / ' : ''}
                  {ratio.toFixed(1)}
                </b>
              ))}
            </span>
          ))}
        </p>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Arrondi</legend>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Arrondi">
          {THEME_RADII.map((radius) => (
            <Button
              key={radius.value}
              size="xs"
              variant={value.radius === radius.value ? 'default' : 'outline'}
              aria-pressed={value.radius === radius.value}
              onClick={() => onChange({ radius: radius.value })}
              className="flex-1"
            >
              {radius.title}
            </Button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Police</legend>
        <select
          value={value.font}
          onChange={(event) => onChange({ font: event.target.value })}
          className="h-10 w-full rounded-sm border border-border bg-background px-3 text-base"
        >
          {Object.entries(THEME_FONTS).map(([key, font]) => (
            <option key={key} value={key}>
              {font.title}
            </option>
          ))}
        </select>
      </fieldset>
    </div>
  );
}

/* ---------- Galerie ---------- */

interface Sample {
  name: string;
  /** Réglages auxquels l'échantillon réagit, en plus de la police (tous y réagissent). */
  reacts: ('Marque' | 'Arrondi')[];
  wide?: boolean;
  render: () => React.ReactNode;
}

const LEVELS: { title: string; hint: string; samples: Sample[] }[] = [
  {
    title: 'Atomes',
    hint: 'un seul élément visible',
    samples: [
      {
        name: 'Button',
        reacts: ['Marque', 'Arrondi'],
        wide: true,
        render: () => (
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button>Enregistrer</Button>
              <Button variant="secondary">Annuler</Button>
              <Button variant="outline">
                <Plus />
                Ajouter
              </Button>
              <Button variant="ghost">Plus tard</Button>
              <Button variant="destructive">
                <Trash />
                Supprimer
              </Button>
              <Button variant="link">Lien</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button>
                Continuer
                <ButtonCircleIcon>
                  <ArrowRight />
                </ButtonCircleIcon>
              </Button>
              <Button variant="outline">
                <ButtonCircleIcon>
                  <Plus />
                </ButtonCircleIcon>
                Inviter
              </Button>
              <Button size="sm">
                Petit
                <ButtonCircleIcon>
                  <ArrowRight />
                </ButtonCircleIcon>
              </Button>
              <Button size="lg">
                Grand
                <ButtonCircleIcon>
                  <ArrowRight />
                </ButtonCircleIcon>
              </Button>
              <Button size="xs">Très petit</Button>
              <Button disabled>Désactivé</Button>
            </div>
          </div>
        ),
      },
      {
        name: 'Checkbox · Switch · Toggle',
        reacts: ['Marque', 'Arrondi'],
        render: () => (
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <Label className="gap-2">
                <Checkbox defaultChecked /> Coché
              </Label>
              <Label className="gap-2">
                <Checkbox /> Non coché
              </Label>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Label className="gap-2">
                <Switch defaultChecked /> Activé
              </Label>
              <Label className="gap-2">
                <Switch /> Désactivé
              </Label>
            </div>
            <div className="flex gap-1">
              <Toggle aria-label="Gras" defaultPressed>
                <Bold />
              </Toggle>
              <Toggle aria-label="Italique">
                <Italic />
              </Toggle>
              <Toggle aria-label="Souligné">
                <Underline />
              </Toggle>
            </div>
          </div>
        ),
      },
      {
        name: 'Input · Textarea',
        reacts: ['Marque', 'Arrondi'],
        render: () => (
          <div className="grid w-full gap-3">
            <Input defaultValue="Camille Laurent" aria-label="Nom" />
            <Input placeholder="Rechercher un dossier" aria-label="Recherche" />
            <Textarea placeholder="Votre message" aria-label="Message" />
          </div>
        ),
      },
      {
        name: 'Progress · LoadingSpinner · Skeleton',
        reacts: ['Marque', 'Arrondi'],
        render: () => (
          <div className="grid w-full gap-4">
            <Progress value={62} />
            <div className="flex items-center gap-4">
              <LoadingSpinner size="small" />
              <LoadingSpinner />
              <LoadingSpinner size="large" />
              <span className="text-sm text-muted-foreground">Chargement…</span>
            </div>
            <div className="grid gap-2">
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          </div>
        ),
      },
      {
        name: 'Badge · Avatar',
        reacts: ['Marque', 'Arrondi'],
        render: () => (
          <div className="grid gap-3">
            <div className="flex flex-wrap gap-2">
              <Badge>Marque</Badge>
              <Badge variant="secondary">Secondaire</Badge>
              <Badge variant="outline">Contour</Badge>
              <Badge variant="success">Validé</Badge>
              <Badge variant="warning">À revoir</Badge>
              <Badge variant="destructive">Refusé</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Avatar name="Camille Laurent" />
              <Avatar name="Malik Roussel" shape="rounded" />
            </div>
          </div>
        ),
      },
    ],
  },
  {
    title: 'Molécules',
    hint: 'plusieurs atomes, un seul but',
    samples: [
      {
        name: 'StatusPill · Callout',
        reacts: ['Marque', 'Arrondi'],
        wide: true,
        render: () => (
          <div className="grid w-full gap-3">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone="brand" dot label="Nouveau" />
              <StatusPill tone="success" dot label="Terminé" />
              <StatusPill tone="warning" dot label="En attente" />
              <StatusPill tone="info" dot label="En cours" />
              <StatusPill tone="danger" dot label="Annulé" />
            </div>
            <Callout tone="brand" title="Astuce" icon={Info}>
              Les callouts de marque lisent --brand et --brand-strong.
            </Callout>
          </div>
        ),
      },
      {
        name: 'Tabs',
        reacts: ['Arrondi'],
        render: () => (
          <Tabs defaultValue="apercu" className="w-full">
            <TabsList>
              <TabsTrigger value="apercu">Aperçu</TabsTrigger>
              <TabsTrigger value="sessions">Sessions</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="apercu" className="pt-3 text-sm text-muted-foreground">
              Trois sessions planifiées cette semaine.
            </TabsContent>
          </Tabs>
        ),
      },
      {
        name: 'RadioGroup · ToggleGroup',
        reacts: ['Marque', 'Arrondi'],
        render: () => <RadioAndToggles />,
      },
    ],
  },
  {
    title: 'Organismes',
    hint: 'sections autonomes',
    samples: [
      {
        name: 'Card',
        reacts: ['Marque', 'Arrondi'],
        render: () => (
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Formation Excel avancé</CardTitle>
              <CardDescription>12 participants · 3 sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={70} />
            </CardContent>
            <CardFooter className="gap-2">
              <Button size="sm">
                Ouvrir
                <ButtonCircleIcon>
                  <ArrowRight />
                </ButtonCircleIcon>
              </Button>
              <Button size="sm" variant="outline">
                <Bell />
                Rappel
              </Button>
            </CardFooter>
          </Card>
        ),
      },
      {
        name: 'Alert',
        reacts: ['Arrondi'],
        render: () => (
          <Alert>
            <Info />
            <AlertTitle>Informations manquantes</AlertTitle>
            <AlertDescription>Deux stagiaires n’ont pas encore signé.</AlertDescription>
          </Alert>
        ),
      },
      {
        name: 'Table',
        reacts: ['Marque', 'Arrondi'],
        wide: true,
        render: () => (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">
                  <Checkbox aria-label="Tout sélectionner" />
                </TableHead>
                <TableHead>Participant</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ['Camille Laurent', '12 janv.', 'success', 'Présente'],
                ['Malik Roussel', '12 janv.', 'warning', 'À signer'],
                ['Inès Moreau', '19 janv.', 'brand', 'Invitée'],
              ].map(([name, date, tone, label], index) => (
                <TableRow key={name}>
                  <TableCell>
                    <Checkbox defaultChecked={index === 0} aria-label={`Sélectionner ${name}`} />
                  </TableCell>
                  <TableCell>{name}</TableCell>
                  <TableCell>{date}</TableCell>
                  <TableCell>
                    <StatusPill tone={tone as 'success'} dot label={label} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ),
      },
    ],
  },
];

function RadioAndToggles() {
  const [answer, setAnswer] = React.useState('presentiel');
  const [period, setPeriod] = React.useState('semaine');
  return (
    <div className="grid gap-3">
      <RadioGroup value={answer} onValueChange={setAnswer} aria-label="Modalité">
        <RadioGroupItem value="presentiel">Présentiel</RadioGroupItem>
        <RadioGroupItem value="distanciel">Distanciel</RadioGroupItem>
      </RadioGroup>
      <ToggleGroup type="single" variant="outline" value={period} onValueChange={(v) => v && setPeriod(v)}>
        <ToggleGroupItem value="jour">Jour</ToggleGroupItem>
        <ToggleGroupItem value="semaine">Semaine</ToggleGroupItem>
        <ToggleGroupItem value="mois">Mois</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

function Tile({ sample }: { sample: Sample }) {
  return (
    <article
      className={`overflow-hidden rounded-xl border border-border ${sample.wide ? 'lg:col-span-2' : ''}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2 text-sm font-semibold">
        {sample.name}
        <span className="flex gap-1">
          {[...sample.reacts, 'Police'].map((tag) => (
            <span key={tag} className="rounded-sm bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
              {tag}
            </span>
          ))}
        </span>
      </header>
      <div className="grid sm:grid-cols-2">
        {(['light', 'dark'] as const).map((mode) => (
          <div key={mode} className={`${mode} flex min-w-0 items-start bg-background p-5 text-foreground`}>
            {sample.render()}
          </div>
        ))}
      </div>
    </article>
  );
}

function CssExport({ value }: { value: ThemeSettings }) {
  const css = themeCss(value);
  const [copied, setCopied] = React.useState(false);
  return (
    <section className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Le thème en CSS</h2>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            navigator.clipboard.writeText(css).then(
              () => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              },
              () => setCopied(false),
            )
          }
        >
          {copied ? 'Copié' : 'Copier'}
        </Button>
      </div>
      <p className="max-w-prose text-sm text-muted-foreground">
        À poser dans le CSS de l’application, après l’import du design system. <code>--primary</code>,{' '}
        <code>--ring</code> et <code>--sidebar-primary</code> lisent <code>--brand</code> : rien d’autre n’est à
        écrire.
      </p>
      <pre className="max-h-96 overflow-auto rounded-lg border border-border bg-surface-alt p-4 font-mono text-xs leading-relaxed">
        {css}
      </pre>
    </section>
  );
}

function ThemeBuilderPage({
  globals,
  updateGlobals,
}: {
  globals: Record<string, unknown>;
  updateGlobals: (next: Record<string, unknown>) => void;
}) {
  const value = themeFromGlobals(globals);
  const onChange = (next: Partial<ThemeSettings>) => {
    const merged = { ...value, ...next };
    updateGlobals({ brand: merged.brand, radius: String(merged.radius), font: merged.font });
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Settings value={value} onChange={onChange} />
      <div className="grid gap-10 px-6 py-8">
        <p className="max-w-prose text-sm text-muted-foreground">
          Trois réglages, retenus parce que chacun change la plupart des composants : la police tous, l’arrondi et la
          marque les trois quarts. Ils s’appliquent aussi à toutes les stories, depuis la barre d’outils (Marque,
          Arrondi, Police).{' '}
          {value.brand !== DEFAULT_THEME.brand || value.radius !== DEFAULT_THEME.radius || value.font !== DEFAULT_THEME.font ? (
            <button type="button" className="underline" onClick={() => onChange(DEFAULT_THEME)}>
              Revenir au thème par défaut
            </button>
          ) : null}
        </p>
        {LEVELS.map((level) => (
          <section key={level.title} className="grid gap-3">
            <h2 className="text-xl font-semibold">
              {level.title} <span className="text-sm font-normal text-muted-foreground">{level.hint}</span>
            </h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {level.samples.map((sample) => (
                <Tile key={sample.name} sample={sample} />
              ))}
            </div>
          </section>
        ))}
        <CssExport value={value} />
      </div>
    </div>
  );
}

export const ThemeBuilder: StoryObj = {
  name: 'Theme builder',
  // Les hooks de Storybook (`useGlobals`) ne s'appellent que dans la fonction de rendu de la story.
  render: function Render() {
    const [globals, updateGlobals] = useGlobals();
    return <ThemeBuilderPage globals={globals} updateGlobals={updateGlobals} />;
  },
};
