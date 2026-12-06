"use client"

import * as React from "react"
import { ChevronsUpDown, Plus, Loader2, Check } from "../icons"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "../overlays/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./sidebar"

export type Organisation = {
  id: string
  name: string
  logo: React.ElementType
  plan?: string
}

export interface OrganisationSwitcherProps {
  organisations: Organisation[]
  /**
   * Called when the user picks an organisation. The caller is the sole
   * authority for feedback (toasts) and side effects — this component neither
   * notifies nor handles errors itself, so it stays reusable and testable.
   */
  onSelectOrganisation: (org: Organisation) => void | Promise<void>
  activeOrganisationId?: string
  isLoading?: boolean
  isChangingActive?: boolean
  /**
   * Component used to render the "add organisation" action as a link
   * (e.g. `next/link`). Defaults to a plain `<a>` so the DS stays
   * framework-agnostic — mirrors NavMain's `linkComponent` injection.
   */
  linkComponent?: React.ElementType
  /**
   * Destination for the "add organisation" action. When omitted, the action
   * (and its separator) is not rendered.
   */
  addOrganisationHref?: string
  /**
   * `sidebar` (default): trigger styled for the dark app sidebar, rendered
   * inside a `SidebarProvider`. `surface`: trigger styled for a light surface
   * (page content, cards), usable without any sidebar context; the menu opens
   * below the trigger.
   */
  appearance?: "sidebar" | "surface"
  /**
   * `surface` only: text shown in the trigger while no organisation is active,
   * instead of defaulting to the first one — for a choice not made yet.
   */
  placeholder?: string
  /** `sidebar` only: the application's name, shown while no organisation is active. */
  brandName?: string
  /** `sidebar` only: the application's mark, shown next to `brandName`. */
  brandLogo?: React.ReactNode
}

export function OrganisationSwitcher({
  organisations,
  onSelectOrganisation,
  activeOrganisationId,
  isLoading = false,
  isChangingActive = false,
  linkComponent: Link = "a",
  addOrganisationHref,
  appearance = "sidebar",
  placeholder,
  brandName,
  brandLogo,
}: OrganisationSwitcherProps) {
  const usePlaceholder = appearance === "surface" && placeholder !== undefined
  const activeOrganisation = React.useMemo(() => {
    if (activeOrganisationId && organisations.length > 0) {
      return organisations.find((org) => org.id === activeOrganisationId)
    }
    if (!activeOrganisationId && organisations.length > 0 && !usePlaceholder) {
      return organisations[0]
    }
    return undefined
  }, [activeOrganisationId, organisations, usePlaceholder])

  if (appearance === "sidebar" && (!activeOrganisation || isLoading)) {
    return (
      <SidebarMenu className="flex flex-row items-center gap-2">
        <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
          {isLoading ? (
            <Loader2 className="size-6 animate-spin opacity-50" />
          ) : (
            brandLogo
          )}
        </div>
        <div className="grid flex-1 text-left text-sm text-sidebar-accent-foreground leading-tight">
          <span className="truncate font-semibold">
            {isLoading ? "Chargement..." : brandName}
          </span>
          {isLoading && (
            <span className="truncate text-xs text-sidebar-accent-foreground/50">
              Récupération des organisations...
            </span>
          )}
        </div>
      </SidebarMenu>
    )
  }

  const menu = (trigger: React.ReactNode) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-56 rounded-sm"
            align="start"
            side={appearance === "surface" ? "bottom" : "top"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-xs uppercase text-muted-foreground">
              Organisations
            </DropdownMenuLabel>
            {organisations.map((org) => (
              <DropdownMenuItem
                key={org.id}
                onClick={() => {
                  void onSelectOrganisation(org)
                }}
                className="gap-2 p-2"
                disabled={isChangingActive || org.id === activeOrganisationId}
              >
                <div className="flex aspect-square size-7 items-center justify-center rounded-sm bg-sidebar-primary text-sidebar-primary-foreground">
                  <org.logo className="size-4" />
                </div>
                <div className="flex-1 text-sm">{org.name}</div>
                {activeOrganisationId === org.id && (
                  <DropdownMenuShortcut>
                    <Check className="size-4" />
                  </DropdownMenuShortcut>
                )}
              </DropdownMenuItem>
            ))}
            {addOrganisationHref && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="p-2" asChild>
                  <Link href={addOrganisationHref} className="flex w-full items-center gap-2">
                    <Plus className="size-4" />
                    <span>Ajouter une organisation</span>
                  </Link>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
  )

  if (appearance === "surface") {
    // Before a choice (placeholder), the first organisation's logo stands in.
    const TriggerLogo = (activeOrganisation ?? organisations[0])?.logo ?? ChevronsUpDown
    return menu(
      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-md border bg-background p-3 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        disabled={isLoading || isChangingActive || (!activeOrganisation && !usePlaceholder)}
      >
        <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-sm bg-sidebar-primary text-sidebar-primary-foreground">
          {isLoading || isChangingActive ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <TriggerLogo className="size-5" />
          )}
        </div>
        <div className="grid min-w-0 flex-1 text-sm leading-tight">
          <span className={activeOrganisation ? "truncate font-semibold" : "truncate text-muted-foreground"}>
            {activeOrganisation?.name ?? placeholder ?? "Organisation"}
          </span>
          {activeOrganisation?.plan && <span className="truncate text-xs text-muted-foreground">{activeOrganisation.plan}</span>}
        </div>
        <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-50" />
      </button>
    )
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {menu(
            <SidebarMenuButton
              size="lg"
              className="bg-sidebar-foreground/8 border border-sidebar-foreground/12 hover:bg-sidebar-foreground/19 hover:border-sidebar-foreground/38 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              disabled={isLoading}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-sm bg-sidebar-primary text-sidebar-primary-foreground">
                {activeOrganisation && <activeOrganisation.logo className="size-5" />}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold block">
                  {activeOrganisation?.name || "Organisation"}
                </span>
                {activeOrganisation?.plan && (
                  <span className="truncate text-xs block">{activeOrganisation.plan}</span>
                )}
              </div>
              <ChevronsUpDown className="ml-auto !size-4 opacity-50" />
            </SidebarMenuButton>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
