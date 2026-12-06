"use client"

import * as React from "react"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./sidebar"

export interface NavMainItem {
  title: string
  url: string
  icon?: React.ElementType
}

export interface NavMainProps {
  items: NavMainItem[]
  /** Optional group label rendered above the items (uppercased by the DS). */
  label?: string
  /** Current path for active-state matching. When omitted, no item is active. */
  activePath?: string
  /**
   * Link component used to wrap each item (e.g. `next/link`).
   * When omitted, items render as non-navigating buttons — useful for previews.
   */
  linkComponent?: React.ElementType
  className?: string
}

/**
 * NavMain — Pure navigation group for the sidebar.
 *
 * Stateless: the active item and the link implementation are injected via props
 * (`activePath`, `linkComponent`) instead of being read from `next/navigation`,
 * so the component stays framework-agnostic and reusable (app + previews).
 */
export function NavMain({
  items,
  label,
  activePath,
  linkComponent: Link,
  className,
}: NavMainProps) {
  return (
    <SidebarGroup className={className}>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {items.map((item) => {
            const Icon = item.icon
            // Active when the current path is exactly this item's url or a
            // sub-route of it. A bare `includes`/substring check would falsely
            // match e.g. "/dossiers" inside "/espace-formateur/dossiers" and
            // light up two sibling nav groups at once.
            const isActive =
              activePath === item.url || !!activePath?.startsWith(`${item.url}/`)
            const content = (
              <>
                {Icon && <Icon />}
                <span>{item.title}</span>
              </>
            )

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild={!!Link} tooltip={item.title} isActive={isActive}>
                  {Link ? <Link href={item.url}>{content}</Link> : content}
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
