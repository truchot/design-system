import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  BookOpen,
  CalendarDays,
  ChevronsUpDown,
  CreditCard,
  FileText,
  FolderOpen,
  GoogleLogo,
  KeyRound,
  Blocks,
  Users,
} from '../icons';
import { Avatar, AvatarGroup } from '../primitives/avatar';
import { Badge } from '../primitives/badge';
import { Button } from '../primitives/button';
import { Input } from '../primitives/input';
import { Card } from '../display/card';
import { Field, FieldError, FieldLabel, FieldSeparator } from '../display/field';
import { PublicPageLayout } from '../layout/public-page-layout';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '../navigation/sidebar';
import { StoryIllustration } from '../_stories/illustration';

/**
 * Page de connexion par lien magique : un e-mail, un bouton qui envoie le lien,
 * la connexion Google en second choix et le lien vers l'inscription.
 *
 * Assemblée avec `PublicPageLayout` : la colonne de gauche porte le formulaire,
 * la moitié droite (à partir de `lg`) montre un aperçu de l'application,
 * décoratif (`aria-hidden`, `inert`). Tout est neutre : ni nom, ni logo, ni
 * texte de marque ; une application y met sa mascotte, son aperçu et ses liens
 * légaux.
 */
const meta = {
  title: 'Pages/Login',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const legalLinks = [
  { label: 'Mentions légales', href: 'https://www.example.com/mentions-legales/' },
  { label: 'CGU', href: 'https://www.example.com/cgu/' },
];

/* --------------------------------------------------------------------------
   Formulaire
   -------------------------------------------------------------------------- */

function LoginForm({ defaultEmail = '', error }: { defaultEmail?: string; error?: string }) {
  return (
    <form className="flex flex-col gap-4 lg:gap-6 w-full" noValidate onSubmit={(event) => event.preventDefault()}>
      <Field data-invalid={!!error}>
        <FieldLabel htmlFor="login-email">
          E-mail<span className="ml-1 text-destructive">*</span>
        </FieldLabel>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Ex : jean-dupont@email.com"
          defaultValue={defaultEmail}
          aria-invalid={!!error}
        />
        {error && <FieldError>{error}</FieldError>}
      </Field>

      <Button type="submit">Envoyez un lien de connexion</Button>

      <FieldSeparator>Ou continuer avec</FieldSeparator>

      <Button type="button" variant="outline">
        <GoogleLogo weight="bold" />
        <span>Se connecter avec Google</span>
      </Button>
    </form>
  );
}

function SignUpPrompt() {
  return (
    <p className="text-sm text-muted-foreground text-center">
      Pas encore de compte ?{' '}
      <a href="#inscription" className="text-foreground underline underline-offset-4 hover:no-underline">
        Créer un compte
      </a>
    </p>
  );
}

/* --------------------------------------------------------------------------
   Aperçu de l'application (colonne de droite)
   -------------------------------------------------------------------------- */

const navigation = [
  { icon: FolderOpen, label: 'Projets', active: true },
  { icon: BookOpen, label: 'Catalogue' },
  { icon: FileText, label: 'Modèles de documents' },
];

const organisation = [
  { icon: Users, label: 'Membres' },
  { icon: CreditCard, label: 'Facturation' },
  { icon: Blocks, label: 'Intégrations' },
  { icon: KeyRound, label: 'Clés d’API' },
];

interface Step {
  title: string;
  detail?: string;
  people?: string[];
}

const columns: { title: string; progress: string; variant: 'success' | 'info' | 'secondary'; steps: Step[] }[] = [
  {
    title: 'Préparer',
    progress: '4/5',
    variant: 'success',
    steps: [
      { title: 'Recueillir les besoins', detail: '3 objectifs définis' },
      { title: 'Inviter les participants', people: ['Alice Martin', 'Karim Lefèvre', 'Marie Petit'] },
      { title: 'Planifier les sessions', detail: '4 sessions, du 3 au 28 février' },
    ],
  },
  {
    title: 'Réaliser',
    progress: '1/4',
    variant: 'info',
    steps: [
      { title: 'Convocations', detail: 'Envoyées' },
      { title: 'Émargements', detail: 'Aucun émargement enregistré' },
      { title: 'Évaluations', detail: '0 sur 4 complétées' },
    ],
  },
  {
    title: 'Améliorer',
    progress: '0/3',
    variant: 'secondary',
    steps: [
      { title: 'Recueillir les avis', detail: 'Disponible après la dernière session' },
      { title: 'Analyser les résultats', detail: 'À venir' },
    ],
  },
];

function PreviewSidebar() {
  return (
    <Sidebar collapsible="none" className="bg-transparent">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1 font-semibold">
          <Avatar name="Acme" shape="rounded" size="sm" />
          Acme
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton isActive={item.active}>
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Organisation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {organisation.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton>
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="text-sm">
              <Avatar name="Acme Formation" shape="rounded" size="sm" />
              <span className="truncate font-medium">Acme Formation</span>
              <ChevronsUpDown className="ml-auto size-4! opacity-60" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function PreviewContent() {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex h-10 shrink-0 items-center justify-end px-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Avatar name="Louise Durand" size="sm" />
          Louise
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-background text-foreground shadow-sm">
        <div className="border-b px-5 py-3">
          <h2 className="text-xl font-bold">Suivi du projet</h2>
          <p className="text-sm text-muted-foreground">Chaque étape, de la préparation au bilan</p>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-4 overflow-hidden p-4">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">{column.title}</h3>
                <Badge variant={column.variant}>{column.progress}</Badge>
              </div>
              {column.steps.map((step) => (
                <Card key={step.title} className="gap-2 rounded-sm p-3 shadow-none">
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-muted text-muted-foreground">
                      <CalendarDays className="size-4" />
                    </span>
                    <span className="text-sm font-medium">{step.title}</span>
                  </div>
                  <div className="pl-11 text-xs text-muted-foreground">
                    {step.people ? <AvatarGroup items={step.people.map((name) => ({ name }))} size="sm" /> : step.detail}
                  </div>
                </Card>
              ))}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/**
 * La moitié droite : un fond flou en dégradé (tokens d'état) et, dessus, une
 * fenêtre de l'application en perspective, coupée par le bord.
 */
function AppPreview() {
  return (
    <div
      aria-hidden="true"
      inert
      className="relative hidden h-full w-full flex-1 overflow-hidden rounded-3xl bg-sidebar lg:block"
    >
      <div className="absolute inset-0 blur-3xl">
        <div className="absolute -left-1/4 -top-1/4 size-3/4 rounded-full bg-success/50" />
        <div className="absolute right-0 top-1/4 size-2/3 rounded-full bg-info/40" />
        <div className="absolute -bottom-1/4 left-1/4 size-3/4 rounded-full bg-success/40" />
      </div>
      <div className="absolute inset-y-24 left-24 z-10 aspect-video overflow-hidden rounded-2xl border-10 border-card/50 shadow-2xl">
        <SidebarProvider className="min-h-0! size-full gap-2 bg-sidebar/70 p-2">
          <PreviewSidebar />
          <PreviewContent />
        </SidebarProvider>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Page
   -------------------------------------------------------------------------- */

function LoginPage({ withPreview = true, ...form }: React.ComponentProps<typeof LoginForm> & { withPreview?: boolean }) {
  return (
    <PublicPageLayout
      illustration={<StoryIllustration className="w-28 sm:w-36 lg:w-44" />}
      title="Connectez-vous à votre compte"
      description="Entrez votre email ci-dessous pour recevoir un lien pour vous connecter."
      aside={withPreview ? <AppPreview /> : undefined}
      legalLinks={legalLinks}
    >
      <LoginForm {...form} />
      <SignUpPrompt />
    </PublicPageLayout>
  );
}

/** La page telle qu'elle s'affiche : formulaire à gauche, aperçu à droite sur grand écran. */
export const Default: Story = {
  render: () => <LoginPage />,
};

/** Sans aperçu : le formulaire seul, centré. */
export const SansApercu: Story = {
  name: 'Sans aperçu',
  render: () => <LoginPage withPreview={false} />,
};

/** L'adresse saisie n'est pas valide : le champ et son message passent en rouge. */
export const EmailInvalide: Story = {
  name: 'E-mail invalide',
  render: () => <LoginPage defaultEmail="jean-dupont@" error="Entrez une adresse e-mail valide." />,
};
