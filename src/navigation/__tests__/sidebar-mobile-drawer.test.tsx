/**
 * Tiroir mobile en parallaxe — Gherkin BDD.
 *
 * Feature: Révéler le menu mobile au doigt
 *   En tant qu'utilisateur sur mobile
 *   Je veux faire glisser le contenu vers la droite
 *   Afin de découvrir le menu caché derrière lui
 */
import { render, screen, act, cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar, SidebarInset, SidebarProvider } from '../sidebar';

vi.mock('../../utils/hooks/use-mobile', () => ({
  useIsMobile: () => true,
}));

/** Largeur de repli du tiroir quand jsdom ne sait pas mesurer (18rem). */
const DRAWER_WIDTH = 288;

function touch(type: string, clientX: number, clientY: number, timeStamp: number) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'touches', {
    value: type === 'touchend' || type === 'touchcancel' ? [] : [{ clientX, clientY }],
  });
  Object.defineProperty(event, 'timeStamp', { value: timeStamp });
  return event;
}

function renderDrawer() {
  const view = render(
    <SidebarProvider>
      <Sidebar>
        <a href="/formations">Formations</a>
      </Sidebar>
      <SidebarInset>
        <p>Contenu</p>
      </SidebarInset>
    </SidebarProvider>
  );

  const wrapper = document.querySelector<HTMLElement>('[data-slot="sidebar-wrapper"]')!;
  const drawer = document.querySelector<HTMLElement>('[data-slot="sidebar"][data-mobile="true"]')!;
  const progress = () => wrapper.style.getPropertyValue('--sidebar-progress');
  const swipe = (points: Array<[string, number, number]>) => {
    act(() => {
      points.forEach(([type, x, y], index) => {
        wrapper.dispatchEvent(touch(type, x, y, index * 16));
      });
    });
  };

  return { view, wrapper, drawer, progress, swipe };
}

describe('Tiroir mobile en parallaxe', () => {
  it('Given un menu fermé, Then il est masqué et inerte', () => {
    const { drawer, progress } = renderDrawer();
    try {
      expect(progress()).toBe('0');
      expect(drawer.hasAttribute('inert')).toBe(true);
      expect(drawer.getAttribute('data-state')).toBe('closed');
    } finally {
      cleanup();
    }
  });

  it('Given un menu fermé, When on swipe depuis le bord gauche, Then le tiroir suit le doigt', () => {
    const { wrapper, progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 24, 300],
        ['touchmove', 120, 300],
      ]);

      // Le geste se ré-ancre au verrouillage d'axe (24px) : 120 - 24 = 96px.
      expect(Number(progress())).toBeCloseTo(96 / DRAWER_WIDTH, 5);
      expect(wrapper.getAttribute('data-mobile-drawer')).toBe('active');
    } finally {
      cleanup();
    }
  });

  it('Given un swipe franchissant la moitié, When on relâche, Then le menu reste ouvert', () => {
    const { drawer, progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 24, 300],
        ['touchmove', 220, 300],
        ['touchend', 220, 300],
      ]);

      expect(progress()).toBe('1');
      expect(drawer.getAttribute('data-state')).toBe('open');
      expect(drawer.hasAttribute('inert')).toBe(false);
      expect(screen.getByRole('link', { name: 'Formations' })).toBeInTheDocument();
    } finally {
      cleanup();
    }
  });

  it('Given un swipe trop court, When on relâche, Then le menu se referme', () => {
    const { drawer, progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 24, 300],
        ['touchmove', 60, 300],
        ['touchmove', 58, 300],
        ['touchend', 58, 300],
      ]);

      expect(progress()).toBe('0');
      expect(drawer.getAttribute('data-state')).toBe('closed');
    } finally {
      cleanup();
    }
  });

  it('Given un swipe parti du milieu de l écran, Then le menu se révèle aussi', () => {
    const { progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 200, 300],
        ['touchmove', 216, 300],
        ['touchend', 216, 300],
      ]);

      // Le geste s'est bien enclenché, même loin du bord.
      expect(Number(progress())).toBeGreaterThan(0);
    } finally {
      cleanup();
    }
  });

  it('Given un swipe parti d un défilement horizontal, Then celui-ci garde le geste', () => {
    const view = render(
      <SidebarProvider>
        <Sidebar>
          <a href="/formations">Formations</a>
        </Sidebar>
        <SidebarInset>
          <div data-testid="carrousel" style={{ overflowX: 'auto' }}>
            <span>vignettes</span>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
    try {
      const wrapper = document.querySelector<HTMLElement>('[data-slot="sidebar-wrapper"]')!;
      const carrousel = view.getByTestId('carrousel');
      // jsdom ne calcule pas de layout : on simule une piste déjà défilée.
      Object.defineProperty(carrousel, 'scrollWidth', { value: 800, configurable: true });
      Object.defineProperty(carrousel, 'clientWidth', { value: 320, configurable: true });
      carrousel.scrollLeft = 120;

      act(() => {
        [
          ['touchstart', 200, 300],
          ['touchmove', 240, 300],
          ['touchmove', 320, 300],
        ].forEach(([type, x, y], index) => {
          carrousel.dispatchEvent(touch(type as string, x as number, y as number, index * 16));
        });
      });

      expect(wrapper.style.getPropertyValue('--sidebar-progress')).toBe('0');
    } finally {
      cleanup();
    }
  });

  it('Given une zone qui refuse le geste, Then le menu ne bouge pas', () => {
    const view = render(
      <SidebarProvider>
        <Sidebar>
          <a href="/formations">Formations</a>
        </Sidebar>
        <SidebarInset>
          <div data-testid="tableau" data-sidebar-swipe="ignore">
            <span>colonnes</span>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
    try {
      const wrapper = document.querySelector<HTMLElement>('[data-slot="sidebar-wrapper"]')!;
      const tableau = view.getByTestId('tableau');

      act(() => {
        [
          ['touchstart', 40, 300],
          ['touchmove', 80, 300],
          ['touchmove', 260, 300],
        ].forEach(([type, x, y], index) => {
          tableau.dispatchEvent(touch(type as string, x as number, y as number, index * 16));
        });
      });

      expect(wrapper.style.getPropertyValue('--sidebar-progress')).toBe('0');
    } finally {
      cleanup();
    }
  });

  it('Given un geste vertical depuis le bord, Then le défilement de la page est préservé', () => {
    const { progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 12, 240],
        ['touchmove', 40, 120],
      ]);

      expect(progress()).toBe('0');
    } finally {
      cleanup();
    }
  });

  it('Given un menu ouvert, When on swipe vers la gauche, Then il se referme', () => {
    const { drawer, progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 24, 300],
        ['touchmove', 260, 300],
        ['touchend', 260, 300],
      ]);
      expect(progress()).toBe('1');

      swipe([
        ['touchstart', 250, 300],
        ['touchmove', 230, 300],
        ['touchmove', 60, 300],
        ['touchend', 60, 300],
      ]);

      expect(progress()).toBe('0');
      expect(drawer.getAttribute('data-state')).toBe('closed');
    } finally {
      cleanup();
    }
  });

  it('Given un menu ouvert, When on tape le voile, Then il se referme', () => {
    const { progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 24, 300],
        ['touchmove', 260, 300],
        ['touchend', 260, 300],
      ]);

      const scrim = document.querySelector<HTMLElement>('[data-slot="sidebar-scrim"]')!;
      act(() => {
        scrim.click();
      });

      expect(progress()).toBe('0');
    } finally {
      cleanup();
    }
  });

  it('Given un menu ouvert, When on appuie sur Échap, Then il se referme', () => {
    const { progress, swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 24, 300],
        ['touchmove', 260, 300],
        ['touchend', 260, 300],
      ]);

      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      });

      expect(progress()).toBe('0');
      expect(document.body.style.overflow).toBe('');
    } finally {
      cleanup();
    }
  });

  it('Given un menu ouvert, Then le contenu est décalé et hors d atteinte', () => {
    const { swipe } = renderDrawer();
    try {
      swipe([
        ['touchstart', 8, 300],
        ['touchmove', 24, 300],
        ['touchmove', 260, 300],
        ['touchend', 260, 300],
      ]);

      const inset = document.querySelector<HTMLElement>('[data-slot="sidebar-inset"]')!;
      expect(inset.getAttribute('data-drawer-shift')).toBe('true');
      expect(inset.style.transform).toContain('--sidebar-progress');
      expect(inset.hasAttribute('inert')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
    } finally {
      cleanup();
    }
  });
});
