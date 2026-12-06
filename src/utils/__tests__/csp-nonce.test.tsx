import React from 'react';
import { describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { CspNonceProvider, useCspNonce } from '../csp-nonce';

function ShownNonce() {
  return <p>{useCspNonce() ?? 'aucun'}</p>;
}

describe('CspNonceProvider', () => {
  it('donne le nonce du premier rendu, celui que la CSP de la page accepte', () => {
    try {
      render(<CspNonceProvider nonce="premier"><ShownNonce /></CspNonceProvider>);
      expect(screen.getByText('premier')).toBeTruthy();
    } finally {
      cleanup();
    }
  });

  it('garde ce nonce quand le layout est relu avec un nonce neuf', () => {
    try {
      const view = render(<CspNonceProvider nonce="premier"><ShownNonce /></CspNonceProvider>);
      view.rerender(<CspNonceProvider nonce="relu"><ShownNonce /></CspNonceProvider>);
      expect(screen.getByText('premier')).toBeTruthy();
    } finally {
      cleanup();
    }
  });

  it('ne donne aucun nonce hors du fournisseur', () => {
    try {
      render(<ShownNonce />);
      expect(screen.getByText('aucun')).toBeTruthy();
    } finally {
      cleanup();
    }
  });
});
