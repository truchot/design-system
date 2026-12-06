"use client"

import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "./sidebar"

export interface AppSidebarViewProps extends React.ComponentProps<typeof Sidebar> {
  /** Header brand: the product logo. */
  logo?: React.ReactNode
  /** Navigation groups (e.g. one or more `NavMain`). */
  children: React.ReactNode
  /** Footer slot (e.g. workspace nav + organisation switcher). */
  footer?: React.ReactNode
}

/**
 * AppSidebarView — Pure presentational application sidebar.
 *
 * Owns only the chrome: brand header (logo) + scrollable content + footer.
 * It holds no data and triggers no fetching; data-bound wrappers (the app's
 * `AppSidebar`, or a preview) compose the nav and footer and pass them in.
 */
export function AppSidebarView({
  logo,
  children,
  footer,
  ...sidebarProps
}: AppSidebarViewProps) {
  return (
    <Sidebar {...sidebarProps}>
      <SidebarHeader className="w-full">{logo}</SidebarHeader>
      <SidebarContent>{children}</SidebarContent>
      {footer && <SidebarFooter>{footer}</SidebarFooter>}
    </Sidebar>
  )
}
