'use client';

import * as React from 'react';

/**
 * Nonce CSP de la page, pour les `<style>` que l'application pose elle-même
 * (styles de l'éditeur de modèles, couleurs des graphiques).
 *
 * Le navigateur garde la Content-Security-Policy du PREMIER chargement de la
 * page : seul le nonce de cette réponse-là est accepté jusqu'au prochain
 * chargement complet. Or le serveur relit le layout racine à chaque
 * `router.refresh()` ou Server Action qui revalide (changement d'organisme,
 * impersonation, enregistrement…), et chaque relecture porte un nonce neuf.
 * Un `<style>` posé avec ce nonce neuf est refusé : la page perd ses styles
 * sans erreur visible, jusqu'à un rechargement complet.
 *
 * Le fournisseur retient donc le nonce reçu au premier rendu et l'ignore
 * ensuite : l'état d'un composant client survit aux relectures du layout.
 */
const CspNonceContext = React.createContext<string | undefined>(undefined);

export function CspNonceProvider({ nonce, children }: { nonce?: string; children?: React.ReactNode }) {
  const [documentNonce] = React.useState(nonce);
  return <CspNonceContext.Provider value={documentNonce}>{children}</CspNonceContext.Provider>;
}

/** Le nonce que la CSP de cette page accepte, ou `undefined` hors du fournisseur. */
export function useCspNonce(): string | undefined {
  return React.useContext(CspNonceContext);
}
