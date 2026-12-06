"use client"

import React from 'react'
import {
  type Icon,
} from "@tabler/icons-react"
import type { LucideIcon } from "../icons"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./sidebar"

export interface NavWorkspaceProps {
  items: {
    title: string
    url: string
    icon?: Icon | LucideIcon | React.ComponentType<Record<string, never>>
  }[]
  /** Chemin courant, pour l'entrée active ; sans lui, aucune entrée n'est active. */
  activePath?: string
  /** Composant de lien (ex. `next/link`) ; `<a>` par défaut. */
  linkComponent?: React.ElementType
}

/**
 * Groupe « Organisation » du pied de la barre latérale. Sans état : le chemin
 * courant et le composant de lien viennent de l'appelant, comme pour NavMain.
 */
export function NavWorkspace({ items, activePath, linkComponent: Link = "a" }: NavWorkspaceProps) {

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden p-0">
      <SidebarGroupLabel className="uppercase">Organisation</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const IconComponent = item.icon;
          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild isActive={activePath === item.url} className="text-sm [&>svg]:size-4">
                <Link href={item.url}>
                  {IconComponent && <IconComponent />}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}