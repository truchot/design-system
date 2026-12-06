/**
 * Survol fluide du menu latéral — Gherkin BDD.
 *
 * Feature: Un survol qui glisse d'une entrée à l'autre
 *   En tant qu'utilisateur à la souris
 *   Je veux que le fond de survol se déplace d'une entrée du menu à l'autre
 *   Afin de suivre mon pointeur d'un mouvement continu plutôt que par à-coups
 *
 * Un seul fond partagé par menu : il apparaît sous l'entrée survolée, glisse
 * vers la suivante, et s'efface quand le pointeur quitte le menu. Au doigt, il
 * n'y a pas de survol, donc pas de fond.
 */
import { render, cleanup, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '../sidebar';

vi.mock('../../utils/hooks/use-mobile', () => ({
  useIsMobile: () => false,
}));

const ENTRIES = ['Dossiers de formation', 'Programmes de formation', 'Modèles de documents'];
/** Hauteur d'une entrée et écart entre deux entrées (gap-1), en px. */
const ROW = 48;
const GAP = 4;
const MENU_TOP = 100;
const MENU_LEFT = 8;
const WIDTH = 240;

function rect(top: number, left: number, width: number, height: number): DOMRect {
  return {
    top, left, width, height,
    x: left, y: top, right: left + width, bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect;
}

/** jsdom n'a pas de PointerEvent : on pose pointerType à la main, comme un navigateur. */
function pointer(type: string, pointerType: string) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  return event;
}

function renderMenu() {
  const view = render(
    <SidebarProvider>
      <SidebarMenu>
        {ENTRIES.map((title, index) => (
          <SidebarMenuItem key={title}>
            <SidebarMenuButton isActive={index === 0}>
              <span>{title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarProvider>
  );

  const menu = document.querySelector<HTMLElement>('[data-slot="sidebar-menu"]')!;
  const buttons = Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="sidebar-menu-button"]')
  );
  // jsdom ne mesure rien : on donne à chaque entrée sa boîte à l'écran.
  menu.getBoundingClientRect = () => rect(MENU_TOP, MENU_LEFT, WIDTH, ENTRIES.length * (ROW + GAP));
  buttons.forEach((button, index) => {
    button.getBoundingClientRect = () => rect(MENU_TOP + index * (ROW + GAP), MENU_LEFT, WIDTH, ROW);
  });

  const highlight = () =>
    document.querySelectorAll<HTMLElement>('[data-slot="sidebar-menu-highlight"]');
  const hover = (index: number, pointerType = 'mouse') =>
    fireEvent(buttons[index].querySelector('span')!, pointer('pointermove', pointerType));
  const leave = () => fireEvent.pointerLeave(menu);

  return { view, menu, buttons, highlight, hover, leave };
}

describe('Survol fluide du menu latéral', () => {
  it('Given un menu, Then il porte un seul fond de survol, éteint et caché aux lecteurs d écran', () => {
    const { highlight } = renderMenu();
    try {
      expect(highlight()).toHaveLength(1);
      expect(highlight()[0].getAttribute('data-visible')).toBe('false');
      expect(highlight()[0].getAttribute('aria-hidden')).toBe('true');
    } finally {
      cleanup();
    }
  });

  it('Given un menu, When la souris arrive sur une entrée, Then le fond apparaît sous elle', () => {
    const { highlight, hover } = renderMenu();
    try {
      hover(1);

      const fond = highlight()[0];
      expect(fond.getAttribute('data-visible')).toBe('true');
      expect(fond.style.transform).toBe(`translate3d(0px, ${ROW + GAP}px, 0)`);
      expect(fond.style.width).toBe(`${WIDTH}px`);
      expect(fond.style.height).toBe(`${ROW}px`);
    } finally {
      cleanup();
    }
  });

  it('Given le fond sous une entrée, When la souris passe à la suivante, Then le même fond glisse jusqu à elle', () => {
    const { highlight, hover } = renderMenu();
    try {
      hover(0);
      const fond = highlight()[0];

      hover(2);

      expect(highlight()).toHaveLength(1);
      expect(highlight()[0]).toBe(fond);
      expect(fond.style.transform).toBe(`translate3d(0px, ${2 * (ROW + GAP)}px, 0)`);
      expect(fond.getAttribute('data-visible')).toBe('true');
    } finally {
      cleanup();
    }
  });

  it('Given le fond affiché, When la souris quitte le menu, Then il s efface', () => {
    const { highlight, hover, leave } = renderMenu();
    try {
      hover(1);
      leave();

      expect(highlight()[0].getAttribute('data-visible')).toBe('false');
    } finally {
      cleanup();
    }
  });

  it('Given un écran tactile, When le doigt touche une entrée, Then aucun fond de survol n apparaît', () => {
    const { highlight, hover } = renderMenu();
    try {
      hover(1, 'touch');

      expect(highlight()[0].getAttribute('data-visible')).toBe('false');
    } finally {
      cleanup();
    }
  });

  it('Given un menu à fond fluide, Then les entrées ne peignent plus leur propre fond au survol', () => {
    const { buttons } = renderMenu();
    try {
      buttons.forEach((button) => {
        expect(button.className).toContain('hover:bg-transparent');
      });
    } finally {
      cleanup();
    }
  });

  it('Given le réglage « réduire les animations », Then le fond ne glisse plus mais apparaît sur place', () => {
    const { highlight } = renderMenu();
    try {
      expect(highlight()[0].className).toContain('motion-reduce:transition-opacity');
    } finally {
      cleanup();
    }
  });
});
