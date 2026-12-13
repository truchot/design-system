import '@testing-library/jest-dom/vitest';

import * as React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { FullPageState } from '../full-page-state';

/**
 * Le disque blanc suit par défaut la hauteur de la page ; une page peut le
 * personnaliser par ses classes, qui remplacent celles qu'elles contredisent.
 */
afterEach(cleanup);

function discOf(container: HTMLElement): HTMLElement {
  const disc = container.querySelector<HTMLElement>('[data-slot="full-page-state-disc"]');
  if (!disc) throw new Error('pas de disque');
  return disc;
}

describe('FullPageState : classes du disque', () => {
  it('Étant donné aucune classe, alors le disque garde sa taille par défaut', () => {
    const { container } = render(<FullPageState title="Rien ici" description="Aucun élément." />);

    expect(discOf(container)).toHaveClass('max-w-[80%]', 'lg:max-h-[80%]', 'bg-card', 'rounded-full');
  });

  it('Étant donné des classes de taille, alors elles remplacent celles du disque qu’elles contredisent', () => {
    const { container } = render(
      <FullPageState
        title="Bien essayé"
        description="Votre essai est terminé."
        discClassName="h-[81vh] w-auto max-w-none lg:h-[62vh] lg:max-h-none"
      />,
    );
    const disc = discOf(container);

    expect(disc).toHaveClass('h-[81vh]', 'w-auto', 'max-w-none', 'lg:h-[62vh]', 'lg:max-h-none', 'bg-card', 'rounded-full');
    expect(disc).not.toHaveClass('h-auto', 'w-full', 'max-w-[80%]', 'lg:h-full', 'lg:max-h-[80%]');
  });
});
