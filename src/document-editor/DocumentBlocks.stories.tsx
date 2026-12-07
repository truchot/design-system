import type { Meta, StoryObj } from '@storybook/react-vite';

import { DocumentEditor } from './DocumentEditor';
import { trainingImageVariables, trainingVariables } from './__fixtures__/trainingCatalog';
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
      <DocumentEditor
        content={content}
        onUpdate={() => undefined}
        variables={[...trainingVariables, ...trainingImageVariables]}
        imageValues={{ org_logo: logoUrl }}
        onUploadImage={async (file) => ({ url: URL.createObjectURL(file) })}
        className="h-[560px]"
      />
    </div>
  );
}

function image(attrs: { variable?: string; src?: string; width?: number }): TiptapNode {
  return { type: 'image', attrs: { variable: attrs.variable ?? null, src: attrs.src ?? null, width: attrs.width ?? null } };
}

const args = { content: null, onUpdate: () => undefined };

/**
 * `image` d'une variable image : l'image que l'application donne pour elle
 * (`imageValues`), dans une boîte par défaut ; sélectionnée, ses coins la
 * redimensionnent, proportions gardées.
 */
export const Image: Story = {
  name: 'Bloc Image',
  args,
  render: () => <Example content={page(image({ variable: 'org_logo' }))} logoUrl="/logo.svg" />,
};

/** Sans image pour sa variable, le bloc montre un exemple à son nom : la place est réservée. */
export const ImageExample: Story = {
  name: 'Bloc Image, sans image fournie',
  args,
  render: () => <Example content={page(image({ variable: 'org_logo' }))} logoUrl={null} />,
};

/** Un bloc Image vide propose les variables image et, si l'application le permet, le dépôt d'un fichier. */
export const EmptyImage: Story = {
  name: 'Bloc Image vide',
  args,
  render: () => <Example content={page(image({}))} logoUrl="/logo.svg" />,
};

/** Une largeur choisie (en points) : la hauteur suit les proportions de l'image. */
export const SizedImage: Story = {
  name: 'Bloc Image, largeur choisie',
  args,
  render: () => <Example content={page(image({ variable: 'org_logo', width: 200 }))} logoUrl="/logo.svg" />,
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
