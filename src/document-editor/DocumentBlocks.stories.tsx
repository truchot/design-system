import type { Meta, StoryObj } from '@storybook/react-vite';

import { DocumentEditor } from './DocumentEditor';
import { trainingVariables } from './__fixtures__/trainingCatalog';
import type { TiptapDocument, TiptapNode } from './model/TemplateContent';

/**
 * Les blocs propres aux documents, chacun dans une page. Ce sont des nœuds
 * TipTap, rendus par l'éditeur ; leurs noms sont ceux qu'on enregistre.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur de documents/Blocs',
  component: DocumentEditor,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DocumentEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

function page(...content: TiptapNode[]): TiptapDocument {
  return { type: 'doc', content: [{ type: 'page', content: [...content, { type: 'pageFooter', content: [{ type: 'paragraph' }] }] }] };
}

function Example({ content, logoUrl }: { content: TiptapDocument; logoUrl?: string | null }) {
  return (
    <div className="bg-muted/40 p-6">
      <DocumentEditor content={content} onUpdate={() => undefined} variables={trainingVariables} logoUrl={logoUrl} className="h-[560px]" />
    </div>
  );
}

const args = { content: null, onUpdate: () => undefined };

/** `organizationLogo` : le logo fourni par l'application (`logoUrl`), dans une boîte fixe. */
export const Logo: Story = {
  name: 'Bloc logo',
  args,
  render: () => <Example content={page({ type: 'organizationLogo' })} logoUrl="/logo.svg" />,
};

/** Sans logo fourni, le bloc montre un exemple : la place est réservée. */
export const LogoExample: Story = {
  name: 'Bloc logo, sans logo fourni',
  args,
  render: () => <Example content={page({ type: 'organizationLogo' })} logoUrl={null} />,
};

/** `signatureBlock` : deux colonnes de signature, aux titres modifiables (variables comprises). */
export const Signature: Story = {
  name: 'Bloc signature',
  args,
  render: () => <Example content={page({ type: 'paragraph', content: [{ type: 'text', text: 'Fait pour servir et valoir ce que de droit.' }] }, { type: 'signatureBlock' })} />,
};

/** `templateVariable` : une variable `{{clé}}` se lit par son libellé, en pastille. */
export const VariablePill: Story = {
  name: 'Pastille de variable',
  args,
  render: () => (
    <Example
      content={page({ type: 'paragraph', content: [{ type: 'text', text: 'Formation {{training_title}} de {{training_hours}} heures, pour {{org_name}}.' }] })}
    />
  ),
};

/** `pageFooter` : le pied de page, répété sur chaque page, avec ses variables. */
export const Footer: Story = {
  name: 'Pied de page',
  args,
  render: () => (
    <Example
      content={{
        type: 'doc',
        content: [
          {
            type: 'page',
            content: [
              { type: 'paragraph', content: [{ type: 'text', text: 'Le corps du document.' }] },
              { type: 'pageFooter', content: [{ type: 'paragraph', content: [{ type: 'text', text: '{{org_name}} — SIRET {{org_siret}}' }] }] },
            ],
          },
        ],
      }}
    />
  ),
};
