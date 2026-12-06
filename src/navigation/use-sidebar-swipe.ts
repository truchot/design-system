"use client"

import * as React from "react"

/**
 * Attribut d'échappement : un composant qui gère lui-même les gestes
 * horizontaux (carrousel, poignée de glisser-déposer) peut poser
 * `data-sidebar-swipe="ignore"` pour que le tiroir le laisse tranquille.
 */
const OPT_OUT_ATTRIBUTE = "data-sidebar-swipe"

/** Déplacement (px) avant de verrouiller le geste sur un axe. */
const AXIS_LOCK_THRESHOLD = 8

/** Vitesse (px/ms) au-delà de laquelle le geste est traité comme un lancer. */
const FLING_VELOCITY = 0.35

/** Repli si le tiroir n'est pas encore mesurable (18rem à 16px/rem). */
const FALLBACK_DRAWER_WIDTH = 288

type GestureAxis = "undecided" | "horizontal"

type Gesture = {
  target: Element | null
  startX: number
  startY: number
  startProgress: number
  width: number
  axis: GestureAxis
  progress: number
  lastX: number
  lastAt: number
  velocity: number
}

interface UseSidebarSwipeOptions {
  /** Le geste n'est écouté que sur mobile. */
  enabled: boolean
  open: boolean
  setOpen: (open: boolean) => void
  /** Conteneur qui porte `--sidebar-progress` et reçoit les événements tactiles. */
  containerRef: React.RefObject<HTMLDivElement | null>
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))

/**
 * Vrai si le geste appartient à quelqu'un d'autre : une zone qui a demandé à
 * être ignorée, ou un défilement horizontal qui a encore de la marge à gauche.
 * Un swipe vers la droite fait défiler ce contenu avant d'ouvrir le menu, comme
 * le ferait un enchaînement de scroll natif.
 */
function belongsToAnotherScroller(target: Element | null, boundary: Element) {
  let node: Element | null = target
  while (node && node !== boundary) {
    if (node.getAttribute(OPT_OUT_ATTRIBUTE) === "ignore") return true
    if (node.scrollWidth > node.clientWidth && node.scrollLeft > 0) {
      const overflowX = window.getComputedStyle(node).overflowX
      if (overflowX === "auto" || overflowX === "scroll") return true
    }
    node = node.parentElement
  }
  return false
}

/**
 * Ouvre/ferme le tiroir mobile au doigt et publie l'avancement du geste dans
 * `--sidebar-progress` (0 fermé → 1 ouvert) sur le conteneur.
 *
 * Le swipe vers la droite ouvre depuis n'importe où dans la page, sauf s'il
 * revient à une zone scrollable horizontalement (voir belongsToAnotherScroller).
 *
 * La variable est écrite directement dans le DOM plutôt que via un état React :
 * un `setState` par `touchmove` ferait re-rendre tout l'arbre à 60 fps.
 */
export function useSidebarSwipe({
  enabled,
  open,
  setOpen,
  containerRef,
}: UseSidebarSwipeOptions) {
  const [isDragging, setIsDragging] = React.useState(false)
  const gestureRef = React.useRef<Gesture | null>(null)

  const setProgress = React.useCallback(
    (value: number) => {
      containerRef.current?.style.setProperty("--sidebar-progress", `${value}`)
    },
    [containerRef]
  )

  // Synchronise la variable avec l'état ouvert/fermé pour les bascules qui ne
  // viennent pas d'un geste (bouton, raccourci clavier, passage en desktop).
  React.useEffect(() => {
    setProgress(enabled && open ? 1 : 0)
  }, [enabled, open, setProgress])

  React.useEffect(() => {
    const container = containerRef.current
    if (!enabled || !container) return

    const measureDrawer = () => {
      const drawer = container.querySelector<HTMLElement>(
        '[data-slot="sidebar"][data-mobile="true"]'
      )
      return drawer?.offsetWidth || FALLBACK_DRAWER_WIDTH
    }

    const endGesture = () => {
      const gesture = gestureRef.current
      gestureRef.current = null
      if (!gesture || gesture.axis !== "horizontal") return
      setIsDragging(false)

      const flung = Math.abs(gesture.velocity) > FLING_VELOCITY
      const shouldOpen = flung ? gesture.velocity > 0 : gesture.progress > 0.5

      setProgress(shouldOpen ? 1 : 0)
      if (shouldOpen !== open) setOpen(shouldOpen)
    }

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        endGesture()
        return
      }
      const touch = event.touches[0]
      gestureRef.current = {
        target: event.target instanceof Element ? event.target : null,
        startX: touch.clientX,
        startY: touch.clientY,
        startProgress: open ? 1 : 0,
        width: measureDrawer(),
        axis: "undecided",
        progress: open ? 1 : 0,
        lastX: touch.clientX,
        lastAt: event.timeStamp,
        velocity: 0,
      }
    }

    const handleTouchMove = (event: TouchEvent) => {
      const gesture = gestureRef.current
      if (!gesture || event.touches.length !== 1) return
      const touch = event.touches[0]

      if (gesture.axis === "undecided") {
        const dx = touch.clientX - gesture.startX
        const dy = touch.clientY - gesture.startY
        if (
          Math.abs(dx) < AXIS_LOCK_THRESHOLD &&
          Math.abs(dy) < AXIS_LOCK_THRESHOLD
        ) {
          return
        }
        // Le défilement vertical prime, et un geste qui pousse dans le sens
        // déjà atteint (ouvrir un menu ouvert) n'a rien à animer.
        if (Math.abs(dy) >= Math.abs(dx) || (open ? dx >= 0 : dx <= 0)) {
          gestureRef.current = null
          return
        }
        // Vérifié seulement ici : la remontée du DOM ne coûte rien tant qu'on
        // n'a pas affaire à un vrai geste horizontal.
        if (!open && belongsToAnotherScroller(gesture.target, container)) {
          gestureRef.current = null
          return
        }
        gesture.axis = "horizontal"
        // Ré-ancre sur le point de verrouillage pour que le tiroir ne saute
        // pas du seuil de détection.
        gesture.startX = touch.clientX
        setIsDragging(true)
      }

      const elapsed = event.timeStamp - gesture.lastAt
      if (elapsed > 0) {
        gesture.velocity = (touch.clientX - gesture.lastX) / elapsed
      }
      gesture.lastX = touch.clientX
      gesture.lastAt = event.timeStamp
      gesture.progress = clamp(
        gesture.startProgress + (touch.clientX - gesture.startX) / gesture.width
      )

      // Le listener est non passif : on peut couper le scroll de la page.
      event.preventDefault()
      setProgress(gesture.progress)
    }

    container.addEventListener("touchstart", handleTouchStart, { passive: true })
    container.addEventListener("touchmove", handleTouchMove, { passive: false })
    container.addEventListener("touchend", endGesture)
    container.addEventListener("touchcancel", endGesture)

    return () => {
      container.removeEventListener("touchstart", handleTouchStart)
      container.removeEventListener("touchmove", handleTouchMove)
      container.removeEventListener("touchend", endGesture)
      container.removeEventListener("touchcancel", endGesture)
    }
  }, [enabled, open, setOpen, setProgress, containerRef])

  return isDragging
}
