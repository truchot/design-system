import type { Meta, StoryObj } from '@storybook/react-vite';
import { EditorContent } from '@tiptap/react';

import { DocumentEditorToolbar } from './DocumentEditorToolbar';
import { TEMPLATE_VARIABLE_NODE } from './extensions/TemplateVariableNode';
import { trainingVariables } from './__fixtures__/trainingCatalog';
import { useStoryDocumentEditor } from './_stories/useStoryDocumentEditor';

/**
 * La barre d'outils de l'éditeur de documents, branchée sur un vrai éditeur.
 * Dans l'éditeur complet, elle flotte au-dessus du bloc sélectionné.
 *
 * **Se compose de**, segment par segment :
 * - **Bloc** : `BlockTypeMenu` (titres 1 à 6, paragraphe, listes, et l'insertion d'un saut de
 *   page ou d’un bloc Image) et `BlockPositionControls` (`BlockMover`) ;
 * - **Mise en forme** : deux `BlockToolbarButton` à bascule (gras, italique) ;
 * - **Variables** : `VariableMenu`, avec « Créer une formule personnalisée » quand l'application fournit des calculs ;
 * - **Options du bloc** : `BlockOptionsMenu` (`BlockActionsMenu`).
 *
 * Dans le pied de page, le type de bloc ne se change pas.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur de documents/Barre d’outils',
  component: DocumentEditorToolbar,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof DocumentEditorToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

function Example({ withFormulas }: { withFormulas: boolean }) {
  const editor = useStoryDocumentEditor();
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="w-max rounded-lg border border-toolbar-border bg-card shadow-md">
        <DocumentEditorToolbar
          editor={editor}
          variables={trainingVariables}
          onInsertVariable={(key) => editor?.chain().focus().insertContent({ type: TEMPLATE_VARIABLE_NODE, attrs: { key } }).run()}
          onOpenFormula={withFormulas ? () => undefined : undefined}
        />
      </div>
      <div className="w-[640px] rounded-lg border bg-white p-8 text-sm [&_.ProseMirror]:outline-none [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_[data-type=page-footer]]:mt-6 [&_[data-type=page-footer]]:border-t [&_[data-type=page-footer]]:pt-2 [&_[data-type=page-footer]]:text-xs [&_[data-type=page-footer]]:text-muted-foreground">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

const args = { editor: null };

/** Avec les variables et les formules. */
export const Default: Story = {
  name: 'Avec formules',
  args,
  render: () => <Example withFormulas />,
};

/** Sans calculs fournis : le menu des variables ne propose pas de formule. */
export const WithoutFormulas: Story = {
  name: 'Sans formules',
  args,
  render: () => <Example withFormulas={false} />,
};
