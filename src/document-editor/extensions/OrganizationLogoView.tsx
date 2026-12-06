'use client';

import { createContext, useContext } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { LOGO_BOX, LOGO_GAP } from '../model/logoGeometry';
import { PX_PER_PT } from '../model/PageGeometry';

/**
 * L'adresse du logo que montre le bloc « Logo », `null` s'il n'y en a pas,
 * `undefined` tant qu'on ne le sait pas encore. Posé par l'éditeur (`logoUrl`).
 */
export const DocumentLogoContext = createContext<string | null | undefined>(undefined);

const BOX = { width: LOGO_BOX.width * PX_PER_PT, height: LOGO_BOX.height * PX_PER_PT };
/** Un logo en longueur, la forme la plus courante : l'exemple montré tant qu'aucun logo n'est déposé. */
const EXAMPLE = { width: BOX.width, height: BOX.width / 5 };

/**
 * Le bloc « Logo » dans l'éditeur, à la taille où il s'imprime : le vrai
 * logo s'il est connu, sinon un exemple de même taille. Rien de ce bloc n'est
 * modifiable ici : le document ne garde que sa place, l'application fournit
 * l'image (`logoUrl`) pour tous les documents à la fois.
 */
export function OrganizationLogoView() {
  const logoUrl = useContext(DocumentLogoContext);

  return (
    <NodeViewWrapper
      className="organization-logo"
      data-type="organization-logo"
      contentEditable={false}
      style={{ marginBottom: LOGO_GAP * PX_PER_PT }}
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt="Logo"
          style={{ display: 'block', maxWidth: BOX.width, maxHeight: BOX.height, width: 'auto', height: 'auto' }}
        />
      ) : (
        <div
          className="organization-logo-example"
          style={{ width: EXAMPLE.width, height: EXAMPLE.height }}
          title={logoUrl === null ? 'Aucun logo pour l’instant : il s’imprimera ici.' : undefined}
        >
          Votre logo
        </div>
      )}
    </NodeViewWrapper>
  );
}
