"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { VariantProps, cva } from "class-variance-authority"
import { PanelLeftIcon } from "../icons"

import { useIsMobile } from "../utils/hooks/use-mobile"
import { useSidebarSwipe } from "./use-sidebar-swipe"
import { cn } from "../utils"
import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Separator } from "../primitives/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../overlays/sheet"
import { Skeleton } from "../primitives/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../primitives/tooltip"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

/**
 * Décalage du menu mobile quand il est fermé. Le contenu glisse d'une largeur
 * de tiroir, le menu de cette distance-là seulement : les deux plans avancent
 * à des vitesses différentes, d'où la parallaxe.
 */
const SIDEBAR_MOBILE_PARALLAX = "5rem"

/**
 * Durée et courbe de l'ouverture/fermeture hors geste.
 *
 * 220ms : 320 donnait une animation perçue comme lente. La courbe démarre
 * vite puis décélère longuement, ce qui étire la fin du mouvement — une durée
 * qui passerait avec une courbe linéaire traîne avec celle-ci. Le
 * `setTimeout` qui garde le contenu transformé pendant la fermeture dérive de
 * la même constante, les deux ne peuvent pas se désynchroniser.
 */
const SIDEBAR_MOBILE_DURATION_MS = 220
const SIDEBAR_MOBILE_EASING = "cubic-bezier(0.32, 0.72, 0, 1)"
const SIDEBAR_MOBILE_TRANSITION = [
  `transform ${SIDEBAR_MOBILE_DURATION_MS}ms ${SIDEBAR_MOBILE_EASING}`,
  `opacity ${SIDEBAR_MOBILE_DURATION_MS}ms ${SIDEBAR_MOBILE_EASING}`,
].join(", ")

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
  /** Un doigt est en train de tirer le tiroir mobile : pas de transition CSS. */
  isSwiping: boolean
  /**
   * Le tiroir mobile est ouvert, tiré, ou en train de se refermer. Sert à ne
   * transformer le contenu que pendant l'interaction : une transform permanente
   * ferait du contenu le bloc conteneur de ses descendants `position: fixed`.
   */
  mobileDrawerActive: boolean
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  enableKeyboardShortcut = false,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Opt-in : écoute Ctrl/Cmd+B sur la fenêtre pour ouvrir/fermer la sidebar.
   * Désactivé par défaut : le raccourci volait le Ctrl/Cmd+B du navigateur et
   * des éditeurs (gras). Defaults to `false`.
   */
  enableKeyboardShortcut?: boolean
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }

      // This sets the cookie to keep the sidebar state.
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [setOpenProp, open]
  )

  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  // Geste tactile : le tiroir suit le doigt et publie son avancement dans
  // `--sidebar-progress` sur le wrapper (voir useSidebarSwipe).
  const wrapperRef = React.useRef<HTMLDivElement>(null)
  const isSwiping = useSidebarSwipe({
    enabled: isMobile,
    open: openMobile,
    setOpen: setOpenMobile,
    containerRef: wrapperRef,
  })

  // La transform du contenu doit survivre à l'animation de fermeture, sinon le
  // contenu reviendrait d'un coup au lieu de glisser.
  const [mobileDrawerActive, setMobileDrawerActive] = React.useState(false)
  React.useEffect(() => {
    if (!isMobile) {
      setMobileDrawerActive(false)
      return
    }
    if (openMobile || isSwiping) {
      setMobileDrawerActive(true)
      return
    }
    const timer = window.setTimeout(
      () => setMobileDrawerActive(false),
      SIDEBAR_MOBILE_DURATION_MS
    )
    return () => window.clearTimeout(timer)
  }, [isMobile, openMobile, isSwiping])

  // Tiroir ouvert : la page derrière ne défile plus.
  React.useEffect(() => {
    if (!isMobile || !openMobile) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isMobile, openMobile])

  // Échap referme le tiroir mobile.
  React.useEffect(() => {
    if (!isMobile || !openMobile) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMobile(false)
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [isMobile, openMobile, setOpenMobile])

  // Adds a keyboard shortcut to toggle the sidebar.
  React.useEffect(() => {
    if (!enableKeyboardShortcut) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar, enableKeyboardShortcut])

  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      isSwiping,
      mobileDrawerActive,
    }),
    [
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      isSwiping,
      mobileDrawerActive,
    ]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>
        <div
          ref={wrapperRef}
          data-slot="sidebar-wrapper"
          data-mobile-drawer={mobileDrawerActive ? "active" : "idle"}
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              "--sidebar-width-mobile": SIDEBAR_WIDTH_MOBILE,
              "--sidebar-mobile-parallax": SIDEBAR_MOBILE_PARALLAX,
              "--sidebar-progress": 0,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            "group/sidebar-wrapper origin-left transition-all duration-300 delay-0 ease-out flex min-h-svh w-full",
            // Le contenu décalé déborde à droite pendant l'ouverture : `clip`
            // masque ce débordement sans créer de conteneur de défilement.
            "data-[mobile-drawer=active]:overflow-x-clip",
            {
              // "data-[aria-hidden=true]:scale-98 data-[aria-hidden=true]:-translate-x-10": state === "expanded",
            },
            className
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
}) {
  const {
    isMobile,
    state,
    openMobile,
    setOpenMobile,
    isSwiping,
    mobileDrawerActive,
  } = useSidebar()
  const drawerRef = React.useRef<HTMLElement>(null)
  const focusOriginRef = React.useRef<HTMLElement | null>(null)

  // Le tiroir n'est pas un dialogue Radix : on gère nous-mêmes le focus, qui
  // entre dans le menu à l'ouverture et revient à son point de départ ensuite.
  React.useEffect(() => {
    if (!isMobile) return
    if (openMobile) {
      focusOriginRef.current = document.activeElement as HTMLElement | null
      drawerRef.current?.focus({ preventScroll: true })
      return
    }
    focusOriginRef.current?.focus?.({ preventScroll: true })
    focusOriginRef.current = null
  }, [isMobile, openMobile])

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          "bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col",
          className
        )}
        style={style}
        {...props}
      >
        {children}
      </div>
    )
  }

  // Le tiroir en parallaxe est ancré à gauche ; une sidebar de droite garde le
  // panneau modal classique.
  if (isMobile && side === "right") {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
        <SheetContent
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className="w-(--sidebar-width) p-0 [&>button]:hidden"
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
          side={side}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Displays the mobile sidebar.</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  if (isMobile) {
    return (
      <>
        {/* Voile : assombrit le contenu au fil du geste, et le referme au tap. */}
        <div
          aria-hidden="true"
          data-slot="sidebar-scrim"
          data-state={mobileDrawerActive ? "active" : "idle"}
          onClick={() => setOpenMobile(false)}
          className="fixed inset-0 z-20 bg-overlay data-[state=idle]:pointer-events-none"
          style={{
            opacity: "calc(var(--sidebar-progress, 0) * 0.4)",
            transition: isSwiping ? "none" : SIDEBAR_MOBILE_TRANSITION,
          }}
        />
        {/*
          Deux boîtes, deux transforms, aucune propriété repeinte par frame.

          La fenêtre porte `overflow-hidden` : la découpe est statique, c'est
          elle qui glisse. Son bord droit à l'écran vaut progress × largeur,
          exactement la bande que le contenu libère — ce que faisait le
          `clip-path` animé, mais `clip-path` force un repaint du menu entier à
          chaque frame, là où une transform reste sur le compositeur.

          Le menu interne se décale de (1 - progress) × (largeur - parallaxe) :
          composé avec la fenêtre, il atterrit à (progress - 1) × parallaxe,
          soit la même parallaxe qu'avant.
        */}
        <div
          aria-hidden={!openMobile && !isSwiping}
          data-slot="sidebar-mobile-window"
          className="fixed inset-y-0 left-0 z-30 w-(--sidebar-width-mobile) overflow-hidden"
          style={{
            transform:
              "translate3d(calc((var(--sidebar-progress, 0) - 1) * var(--sidebar-width-mobile)), 0, 0)",
            transition: isSwiping ? "none" : SIDEBAR_MOBILE_TRANSITION,
            // Une couche GPU permanente coûte de la mémoire pour rien : elle
            // n'est demandée que pendant le geste et l'animation.
            willChange: mobileDrawerActive ? "transform" : undefined,
          }}
        >
          <aside
            ref={drawerRef}
            tabIndex={-1}
            aria-label="Navigation principale"
            inert={!openMobile && !isSwiping}
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            data-state={openMobile ? "open" : "closed"}
            data-side={side}
            data-variant={variant}
            className={cn(
              "text-sidebar-foreground flex h-full w-full flex-col outline-none",
              className
            )}
            style={{
              transform:
                "translate3d(calc((1 - var(--sidebar-progress, 0)) * (var(--sidebar-width-mobile) - var(--sidebar-mobile-parallax))), 0, 0)",
              transition: isSwiping ? "none" : SIDEBAR_MOBILE_TRANSITION,
              willChange: mobileDrawerActive ? "transform" : undefined,
              ...style,
            }}
            {...props}
          >
            <div className="flex h-full w-full flex-col">{children}</div>
          </aside>
        </div>
      </>
    )
  }

  return (
    <div
      className="group peer text-sidebar-foreground hidden md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-300 ease-linear",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
        )}
      />
      <div
        data-slot="sidebar-container"
        className={cn(
          "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-300 ease-linear md:flex",
          side === "left"
            ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]"
            : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          // Adjust the padding for floating and inset variants.
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          className
        )}
        style={style}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="group-data-[variant=floating]:border-sidebar-border flex h-full w-full flex-col group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:shadow-sm"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function SidebarTrigger({
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      // className={cn("size-7", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        "hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] sm:flex",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInset({
  className,
  style,
  ...props
}: React.ComponentProps<"div">) {
  // `SidebarInset` s'utilisait seul avant le tiroir mobile : on lit le contexte
  // sans exiger le provider, pour ne pas casser cet usage.
  const sidebar = React.useContext(SidebarContext)
  const shiftedByDrawer = Boolean(sidebar?.isMobile && sidebar.mobileDrawerActive)

  return (
    <div
      data-slot="sidebar-inset"
      data-drawer-shift={shiftedByDrawer ? "true" : undefined}
      // Tiroir ouvert : le contenu est hors d'atteinte, au clavier comme aux
      // technologies d'assistance. Le voile s'occupe du tap pour refermer.
      inert={Boolean(sidebar?.isMobile && sidebar.openMobile)}
      className={cn(
        "relative flex w-full flex-1 flex-col",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className
      )}
      style={{
        ...(shiftedByDrawer
          ? {
              transform:
                "translate3d(calc(var(--sidebar-progress, 0) * var(--sidebar-width-mobile)), 0, 0)",
              transition: sidebar?.isSwiping
                ? "none"
                : SIDEBAR_MOBILE_TRANSITION,
              // shiftedByDrawer n'est vrai que pendant l'interaction : la
              // couche GPU n'existe donc pas au repos.
              willChange: "transform",
            }
          : null),
        ...style,
      }}
      {...props}
    />
  )
}

function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("bg-background h-8 w-full shadow-none", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("bg-sidebar-border mx-2 w-auto", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div"

  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "text-sidebar-foreground/70 ring-sidebar-ring flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium outline-hidden transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        "group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn(
        "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-md p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        // Increases the hit area of the button on mobile.
        "after:absolute after:-inset-2 md:after:hidden",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  )
}

/**
 * Survol fluide : un menu porte un seul fond de survol, partagé par toutes ses
 * entrées. Les entrées ne peignent plus leur propre fond au survol, c'est ce
 * fond qui glisse de l'une à l'autre.
 */
const SidebarMenuFluidHoverContext = React.createContext(false)

function SidebarMenu({
  className,
  children,
  fluidHover = true,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<"ul"> & {
  /** Fond de survol partagé qui glisse d'une entrée à l'autre (par défaut). */
  fluidHover?: boolean
}) {
  const menuRef = React.useRef<HTMLUListElement>(null)
  const highlightRef = React.useRef<HTMLLIElement>(null)

  const hide = React.useCallback(() => {
    highlightRef.current?.setAttribute("data-visible", "false")
  }, [])

  // Une écriture de style par mouvement, sans rendu React : le glissement
  // lui-même est une transition CSS (transform), jouée par le compositeur.
  const handlePointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    onPointerMove?.(event)
    const menu = menuRef.current
    const highlight = highlightRef.current
    if (!fluidHover || !menu || !highlight) return
    // Pas de survol au doigt : le fond reste éteint.
    if (event.pointerType === "touch") return hide()

    const target =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-sidebar="menu-button"]')
        : null
    // Entre deux entrées (l'écart du menu), le fond reste sur la dernière
    // plutôt que de clignoter. Les entrées d'un sous-menu ne le déplacent pas.
    if (!target) return
    if (target.closest('[data-sidebar="menu"]') !== menu) return
    if (target.matches(':disabled, [aria-disabled="true"]')) return hide()

    const box = menu.getBoundingClientRect()
    const item = target.getBoundingClientRect()
    const isFreshEntry = highlight.getAttribute("data-visible") !== "true"

    // Une arrivée dans le menu ne glisse pas depuis l'entrée quittée la fois
    // précédente : le fond se pose sous l'entrée, puis apparaît en fondu.
    if (isFreshEntry) highlight.setAttribute("data-entering", "true")
    highlight.style.transform = `translate3d(${item.left - box.left}px, ${item.top - box.top}px, 0)`
    highlight.style.width = `${item.width}px`
    highlight.style.height = `${item.height}px`
    if (isFreshEntry) {
      void highlight.offsetWidth // valide la position avant de rendre la transition
      highlight.removeAttribute("data-entering")
    }
    highlight.setAttribute("data-visible", "true")
  }

  const handlePointerLeave = (event: React.PointerEvent<HTMLUListElement>) => {
    onPointerLeave?.(event)
    hide()
  }

  return (
    <SidebarMenuFluidHoverContext.Provider value={fluidHover}>
      <ul
        ref={menuRef}
        data-slot="sidebar-menu"
        data-sidebar="menu"
        className={cn("relative flex w-full min-w-0 flex-col gap-1", className)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        {...props}
      >
        {fluidHover && (
          // Premier enfant et positionné : les entrées (relative) se peignent
          // par-dessus, dans l'ordre du document, sans z-index.
          <li
            ref={highlightRef}
            aria-hidden="true"
            role="presentation"
            data-slot="sidebar-menu-highlight"
            data-visible="false"
            className={cn(
              "bg-sidebar-accent pointer-events-none absolute top-0 left-0 rounded-md opacity-0 data-[visible=true]:opacity-100",
              "transition-[transform,width,height,opacity] duration-(--motion-duration-fluid) ease-fluid",
              "data-[entering=true]:transition-opacity data-[entering=true]:duration-(--motion-duration-fade)",
              // Réduire les animations : plus de glissement, le fond apparaît sur place.
              "motion-reduce:transition-opacity motion-reduce:duration-(--motion-duration-fade)"
            )}
          />
        )}
        {children}
      </ul>
    </SidebarMenuFluidHoverContext.Provider>
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-all active:scale-(--motion-scale-press) hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:shrink-0 [&>svg]:opacity-50",
  {
    variants: {
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline:
          "bg-background shadow-[0_0_0_1px_hsl(var(--sidebar-border))] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_hsl(var(--sidebar-accent))]",
      },
      size: {
        default: "px-4 py-3 text-base font-medium [&>svg]:size-5",
        sm: "h-7 text-sm [&>svg]:size-4",
        lg: "h-12 text-lg group-data-[collapsible=icon]:p-0! [&>svg]:size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot : "button"
  const { isMobile, state } = useSidebar()
  const hasFluidHover = React.useContext(SidebarMenuFluidHoverContext)

  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      className={cn(
        sidebarMenuButtonVariants({ variant, size }),
        // Le fond partagé du menu glisse sous l'entrée : elle n'en peint pas un second.
        hasFluidHover && "hover:bg-transparent",
        className
      )}
      {...props}
    />
  )

  if (!tooltip) {
    return button
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent
        side="right"
        align="center"
        hidden={state !== "collapsed" || isMobile}
        {...tooltip}
      />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  showOnHover?: boolean
}) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      className={cn(
        "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-md p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        // Increases the hit area of the button on mobile.
        "after:absolute after:-inset-2 md:after:hidden",
        "peer-data-[size=sm]/menu-button:top-1",
        "peer-data-[size=default]/menu-button:top-1.5",
        "peer-data-[size=lg]/menu-button:top-2.5",
        "group-data-[collapsible=icon]:hidden",
        showOnHover &&
          "peer-data-[active=true]/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 md:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "text-sidebar-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums select-none",
        "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[active=true]/menu-button:text-sidebar-accent-foreground",
        "peer-data-[size=sm]/menu-button:top-1",
        "peer-data-[size=default]/menu-button:top-1.5",
        "peer-data-[size=lg]/menu-button:top-2.5",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  // Random width between 50 to 90%.
  const width = React.useMemo(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`
  }, [])

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-md px-2", className)}
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="size-4 rounded-md"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={
          {
            "--skeleton-width": width,
          } as React.CSSProperties
        }
      />
    </div>
  )
}

/**
 * Sous-entrées d'une entrée de menu, reliées à elle par un filet.
 *
 * Le filet est **centré sur l'icône** de l'entrée de taille par défaut : son
 * retrait vaut la marge du bouton (`px-4`) plus la moitié de l'icône
 * (`size-5`), moins la moitié de son épaisseur. Il prend la couleur de l'icône
 * (`sidebar-foreground` à 50 %) pour rester discret sur le fond sombre.
 */
function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "border-sidebar-foreground/50 mr-3.5 ml-[calc(--spacing(4)+--spacing(2.5)-0.5px)] flex min-w-0 flex-col gap-1 border-l px-2.5 py-0.5",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

/**
 * Sous-entrée : une **réduction** du bouton d'entrée de taille par défaut, au
 * rapport 3/4 — 36 px de haut pour 48, une marge latérale de 12 px pour 16, et
 * 3/4 du rayon `rounded-md`, pour que l'arrondi garde la même proportion par
 * rapport à la hauteur. Un cran en dessous de l'entrée, sans lui disputer le
 * regard.
 */
function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
  size?: "sm" | "md"
  isActive?: boolean
}) {
  const Comp = asChild ? Slot : "a"

  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      className={cn(
        "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground [&>svg]:text-sidebar-accent-foreground flex min-w-0 items-center gap-2 overflow-hidden rounded-[calc(var(--radius-md)*3/4)] px-3 py-2 outline-hidden focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
        "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
        size === "sm" && "text-xs",
        size === "md" && "text-sm",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
