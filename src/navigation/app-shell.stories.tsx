import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronRight,
  ChevronsUpDown,
  CreditCard,
  FileText,
  GraduationCap,
  Home,
  Inbox,
  LogOut,
  Plus,
  Search,
  Settings,
  Users,
} from '../icons';
import { Avatar } from '../primitives/avatar';
import { Separator } from '../primitives/separator';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../display/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../overlays/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from './sidebar';
import { cn } from '../utils';

/**
 * Gabarits d'application (app shell) bâtis avec la Sidebar, à la manière des
 * blocs « sidebar » de shadcn/ui : mêmes composants, assemblés autrement.
 *
 * La Sidebar ne peint pas son fond : chaque gabarit le pose lui-même
 * (`bg-sidebar` sur la barre, sur la carte flottante ou derrière le contenu
 * en inset). Une application peut ainsi y mettre un dégradé ou une image.
 */
const meta = {
  title: 'Organismes/App shell',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Variant = 'sidebar' | 'floating' | 'inset';

const navigation = [
  { icon: Home, label: 'Tableau de bord', active: true },
  { icon: Inbox, label: 'Boîte de réception' },
  { icon: Calendar, label: 'Agenda' },
  { icon: Users, label: 'Équipe' },
  { icon: BarChart3, label: 'Statistiques' },
];

const sections = [
  {
    icon: GraduationCap,
    label: 'Formations',
    items: ['Catalogue', 'Sessions', 'Inscriptions'],
  },
  {
    icon: FileText,
    label: 'Documents',
    items: ['Modèles', 'Envoyés', 'Archivés'],
  },
  {
    icon: BookOpen,
    label: 'Ressources',
    items: ['Guides', 'Changelog'],
  },
];

/* --------------------------------------------------------------------------
   Morceaux de gabarit
   -------------------------------------------------------------------------- */

function WorkspaceSwitcher() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="text-sm data-[state=open]:bg-sidebar-accent">
              <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                A
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-semibold">Acme</span>
                <span className="truncate text-xs opacity-60">Espace de travail</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4! opacity-60" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Espaces</DropdownMenuLabel>
            <DropdownMenuItem>Acme</DropdownMenuItem>
            <DropdownMenuItem>Globex</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Plus /> Ajouter un espace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function MainNavigation() {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Navigation</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {navigation.map((item) => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton size="sm" isActive={item.active} tooltip={item.label}>
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

/** Sous-menus repliables : le premier est ouvert. */
function SectionNavigation() {
  const [open, setOpen] = React.useState<string | null>(sections[0].label);
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Espace</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {sections.map((section) => {
            const isOpen = open === section.label;
            return (
              <SidebarMenuItem key={section.label}>
                <SidebarMenuButton
                  size="sm"
                  tooltip={section.label}
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : section.label)}
                >
                  <section.icon />
                  <span>{section.label}</span>
                  <ChevronRight
                    className={cn('ml-auto transition-transform', isOpen && 'rotate-90')}
                  />
                </SidebarMenuButton>
                {isOpen && (
                  <SidebarMenuSub>
                    {section.items.map((item, index) => (
                      <SidebarMenuSubItem key={item}>
                        <SidebarMenuSubButton href="#" isActive={index === 0}>
                          <span>{item}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function UserMenu() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="text-sm data-[state=open]:bg-sidebar-accent">
              <Avatar name="Camille Martin" size="sm" shape="rounded" className="shrink-0" />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-medium">Camille Martin</span>
                <span className="truncate text-xs opacity-60">camille@acme.test</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4! opacity-60" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuItem>
              <Settings /> Paramètres
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CreditCard /> Facturation
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Bell /> Notifications
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut /> Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function PageHeader({ withTrigger = true }: { withTrigger?: boolean }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      {withTrigger && (
        <>
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4!" />
        </>
      )}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Formations</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Catalogue</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  );
}

/** Contenu factice : des blocs gris, comme dans les gabarits de shadcn/ui. */
function PlaceholderContent() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="aspect-video rounded-xl bg-foreground/5" />
        <div className="aspect-video rounded-xl bg-foreground/5" />
        <div className="aspect-video rounded-xl bg-foreground/5" />
      </div>
      <div className="min-h-64 flex-1 rounded-xl bg-foreground/5" />
    </div>
  );
}

/* --------------------------------------------------------------------------
   Gabarit paramétrable
   -------------------------------------------------------------------------- */

interface AppShellProps {
  variant?: Variant;
  collapsible?: 'offcanvas' | 'icon' | 'none';
  side?: 'left' | 'right';
  defaultOpen?: boolean;
}

function AppShell({
  variant = 'sidebar',
  collapsible = 'offcanvas',
  side = 'left',
  defaultOpen = true,
}: AppShellProps) {
  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      // Inset : la barre et le cadre autour du contenu forment un seul fond.
      className={cn(variant === 'inset' && 'bg-sidebar')}
    >
      <Sidebar
        variant={variant}
        collapsible={collapsible}
        side={side}
        className={cn(
          variant === 'sidebar' && 'border-sidebar-border bg-sidebar',
          variant === 'floating' && '[&_[data-slot=sidebar-inner]]:bg-sidebar',
        )}
      >
        <SidebarHeader>
          <WorkspaceSwitcher />
        </SidebarHeader>
        <SidebarContent>
          <MainNavigation />
          <SectionNavigation />
        </SidebarContent>
        <SidebarFooter>
          <UserMenu />
        </SidebarFooter>
        {collapsible !== 'none' && <SidebarRail />}
      </Sidebar>
      <SidebarInset
        className={cn(
          'bg-background',
          variant === 'inset' && 'md:rounded-xl md:shadow-sm',
          side === 'right' && 'order-first',
        )}
      >
        <PageHeader />
        <PlaceholderContent />
      </SidebarInset>
    </SidebarProvider>
  );
}

/* --------------------------------------------------------------------------
   Variantes
   -------------------------------------------------------------------------- */

/** La barre latérale classique, collée au bord, séparée du contenu par un filet. */
export const Classique: Story = {
  render: () => <AppShell />,
};

/** Le contenu devient une carte posée sur le fond de la barre latérale. */
export const Inset: Story = {
  render: () => <AppShell variant="inset" />,
};

/** La barre latérale devient une carte qui flotte au-dessus de la page. */
export const Flottante: Story = {
  render: () => <AppShell variant="floating" />,
};

/** Repliée, la barre ne garde que les icônes (Cmd+B pour l'ouvrir) ; les libellés passent en infobulle. */
export const RepliableEnIcones: Story = {
  name: 'Repliable en icônes',
  render: () => <AppShell variant="inset" collapsible="icon" defaultOpen={false} />,
};

/** La barre latérale à droite du contenu. */
export const ADroite: Story = {
  name: 'À droite',
  render: () => <AppShell side="right" />,
};

/** Une barre d'en-tête pleine largeur, la barre latérale dessous. */
export const AvecEnTete: Story = {
  name: 'Avec en-tête',
  render: () => (
    <div className="[--header-height:3.5rem]">
      <SidebarProvider className="flex-col">
        <header className="sticky top-0 z-20 flex h-(--header-height) w-full items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4!" />
          <span className="text-sm font-semibold">Acme</span>
          <div className="ml-auto flex h-8 w-64 items-center gap-2 rounded-md border bg-card px-2 text-sm text-muted-foreground">
            <Search className="size-4" /> Rechercher…
          </div>
        </header>
        <div className="flex flex-1">
          <Sidebar className="top-(--header-height) h-[calc(100svh-var(--header-height))]! border-sidebar-border bg-sidebar">
            <SidebarContent>
              <MainNavigation />
              <SectionNavigation />
            </SidebarContent>
            <SidebarFooter>
              <UserMenu />
            </SidebarFooter>
          </Sidebar>
          <SidebarInset className="bg-background">
            <PlaceholderContent />
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  ),
};
