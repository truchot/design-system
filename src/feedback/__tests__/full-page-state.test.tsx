import '@testing-library/jest-dom/vitest';

import * as React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { FullPageState } from '../full-page-state';

/**
 * Le disque blanc suit par défaut la hauteur de la page ; une page plein
 * écran peut fixer sa hauteur, sur mobile et à partir du grand écran.
 */
afterEach(cleanup);

function discOf(container: HTMLElement): HTMLElement {
  const disc = container.querySelector<HTMLElement>('[data-slot="full-page-state-disc"]');
  if (!disc) throw new Error('pas de disque');
  return disc;
}

describe('FullPageState : taille du disque', () => {
  it('Étant donné aucune hauteur, alors le disque garde sa taille par défaut', () => {
    const { container } = render(<FullPageState title="Rien ici" description="Aucun élément." />);

    expect(discOf(container)).toHaveClass('max-w-[80%]');
    expect(discOf(container).style.getPropertyValue('--full-page-state-disc-h')).toBe('');
  });

  it('Étant donné une hauteur mobile et une hauteur grand écran, alors le disque les prend', () => {
    const { container } = render(<FullPageState title="Bien essayé" description="Votre essai est terminé." discHeight={{ base: '81vh', lg: '62vh' }} />);
    const disc = discOf(container);

    expect(disc.style.getPropertyValue('--full-page-state-disc-h')).toBe('81vh');
    expect(disc.style.getPropertyValue('--full-page-state-disc-h-lg')).toBe('62vh');
    expect(disc).toHaveClass('h-(--full-page-state-disc-h)', 'lg:h-(--full-page-state-disc-h-lg)', 'w-auto');
    expect(disc).not.toHaveClass('max-w-[80%]');
  });

  it('Étant donné une seule hauteur, alors elle vaut aussi en grand écran', () => {
    const { container } = render(<FullPageState title="Bien essayé" description="Votre essai est terminé." discHeight={{ base: '70vh' }} />);

    expect(discOf(container).style.getPropertyValue('--full-page-state-disc-h-lg')).toBe('70vh');
  });
});
