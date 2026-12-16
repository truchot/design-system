import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { DocumentEditor } from './DocumentEditor';
import { trainingFormulaCatalog, trainingImageVariables, trainingVariables } from './__fixtures__/trainingCatalog';
import type { UploadImage } from './imageEditing';
import type { EditorCalculation, EditorCalculations } from './formula/editorCalculations';
import { normalizeCalculationName } from './formula/engine/calculationName';
import type { TiptapDocument, TiptapNode } from './model/TemplateContent';
import type { DocumentCustomBlock } from './extensions/CustomBlock';
import { Table } from '../icons';

/**
 * L'éditeur de modèles de documents : des pages A4 qui se paginent seules, un
 * pied de page répété, des blocs Image redimensionnables, des blocs
 * signature, des variables en pastilles et des formules calculées.
 *
 * Tout ce qui est métier vient de l'application, par les props : les
 * variables, le catalogue des données chiffrées et leurs valeurs d'exemple,
 * l'enregistrement des formules, les images et leur dépôt. Ces stories
 * prennent un dossier de formation pour exemple et gardent formules et images
 * en mémoire.
 *
 * **Se compose de** :
 * - la surface TipTap et ses blocs : pages (`page`, `pageFooter`), `image`,
 *   `signatureBlock`, `templateVariable` (Éditeur de documents/Blocs) ;
 * - la pagination automatique (`AutoPagination`) et le saut de page (`PageBreakCommands`) ;
 * - `FloatingToolbar` (Briques/Barre flottante) qui porte `DocumentEditorToolbar`
 *   (Éditeur de documents/Barre d’outils) ;
 * - `FormulaComposer` et `CalculationCard` (Éditeur de documents/Formules), ouverts
 *   depuis le menu des variables ou en tapant « = » ;
 * - la liste des blocs (`blocks`) : ceux de l'éditeur, par leur nom, et ceux de
 *   l'application, qu'elle dessine et remplit à l'impression ; le menu des types
 *   de bloc propose cette liste, dans son ordre.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur de documents/Éditeur complet',
  component: DocumentEditor,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DocumentEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

function paragraph(...content: TiptapNode[]): TiptapNode {
  return { type: 'paragraph', content };
}

function text(value: string, bold = false): TiptapNode {
  return bold ? { type: 'text', text: value, marks: [{ type: 'bold' }] } : { type: 'text', text: value };
}

const CONTRACT: TiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'page',
      content: [
        { type: 'image', attrs: { variable: 'org_logo', src: null, width: null } },
        { type: 'heading', attrs: { level: 1 }, content: [text('Convention de formation professionnelle')] },
        paragraph(text('Entre l’organisme '), text('{{org_name}}'), text(', SIRET '), text('{{org_siret}}'), text(', et le client signataire.')),
        { type: 'heading', attrs: { level: 2 }, content: [text('Article 1 — Objet')] },
        paragraph(text('La présente convention porte sur la formation '), text('{{training_title}}', true), text('.')),
        { type: 'heading', attrs: { level: 2 }, content: [text('Article 2 — Durée')] },
        paragraph(text('La formation dure {{training_hours}} heures, réparties sur {{training_days_count}} journées.')),
        { type: 'heading', attrs: { level: 2 }, content: [text('Article 3 — Prix')] },
        paragraph(text('Le coût de la formation s’élève à {{training_cost}} € HT, dont un acompte de {{advance_payment}} €.')),
        paragraph(text('Fait le {{signature_date}}.')),
        { type: 'pageFooter', content: [paragraph(text('{{org_name}} — Organisme de formation enregistré'))] },
      ],
    },
  ],
};

/** Ce que fait une application : elle garde les formules et les range dans le menu « Variables ». */
function useInMemoryCalculations(): EditorCalculations {
  const [saved, setSaved] = React.useState<EditorCalculation[]>([
    { id: 'calc-1', key: 'calc_jours_stagiaire', name: 'Jours stagiaire', source: '{{training_days_count}} × {{training_attendees_count}}' },
  ]);
  return {
    saved,
    catalog: trainingFormulaCatalog,
    save: async ({ name, source }) => {
      const calculation = { id: `calc-${saved.length + 1}`, key: `calc_${normalizeCalculationName(name).replace(/\s+/g, '_')}`, name, source };
      setSaved((current) => [...current, calculation]);
      return { ok: true, calculation };
    },
    update: async ({ calculationId, name, source }) => {
      const current = saved.find((calculation) => calculation.id === calculationId);
      if (!current) return { ok: false, message: 'Formule introuvable.' };
      const calculation = { ...current, ...(name ? { name } : {}), ...(source ? { source } : {}) };
      setSaved((all) => all.map((each) => (each.id === calculationId ? calculation : each)));
      return { ok: true, calculation };
    },
  };
}

/** Ce que fait une application : elle garde les images déposées (ici, en mémoire du navigateur). */
const uploadInMemory: UploadImage = async (file) => ({ url: URL.createObjectURL(file) });

function Playground({ content, withLogo }: { content: TiptapDocument | null; withLogo: boolean }) {
  const calculations = useInMemoryCalculations();
  const [logo, setLogo] = React.useState<string | null>(withLogo ? '/logo.svg' : null);
  const variables = [
    ...trainingVariables,
    ...trainingImageVariables,
    ...calculations.saved.map((calculation) => ({ key: calculation.key, label: calculation.name, group: 'Vos formules' })),
  ];
  return (
    <div className="bg-muted/40 p-6">
      <DocumentEditor
        content={content}
        onUpdate={() => undefined}
        variables={variables}
        calculations={calculations}
        imageValues={{ org_logo: logo }}
        onUploadImage={uploadInMemory}
        onReplaceVariableImage={async (_key, file) => {
          setLogo(URL.createObjectURL(file));
          return null;
        }}
        placeholder="Rédigez votre convention…"
        className="h-[calc(100svh-3rem)]"
      />
    </div>
  );
}

const args = { content: CONTRACT, onUpdate: () => undefined };

/** Un modèle de convention : logo, variables en pastilles, pied de page. Tapez « = » pour une formule. */
export const Default: Story = {
  args,
  render: () => <Playground content={CONTRACT} withLogo />,
};

/** Sans image pour sa variable, le bloc Image montre un exemple à sa place. */
export const WithoutLogo: Story = {
  name: 'Sans logo',
  args,
  render: () => <Playground content={CONTRACT} withLogo={false} />,
};

/** Un document vide : une page et son indication. */
export const Empty: Story = {
  name: 'Document vide',
  args: { content: null, onUpdate: () => undefined },
  render: () => <Playground content={null} withLogo />,
};

/** Un bloc que l'application ajoute : elle le dessine, l'éditeur le pose dans la page et le propose dans le menu des types de bloc. */
const SUMMARY_TABLE: DocumentCustomBlock = {
  name: 'summaryTable',
  label: 'Tableau récapitulatif',
  icon: Table,
  render: () => (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr>
          <th className="border border-foreground p-2 text-left">Module</th>
          <th className="border border-foreground p-2 text-left">Durée</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="border border-foreground p-2 text-muted-foreground">Une ligne par module, remplie à l’impression</td>
          <td className="border border-foreground p-2" />
        </tr>
      </tbody>
    </table>
  ),
};

const WITH_CUSTOM_BLOCK: TiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'page',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [text('Programme de la formation')] },
        paragraph(text('Les modules de '), text('{{training_title}}', true), text(' :')),
        { type: 'summaryTable' },
      ],
    },
  ],
};

/**
 * La liste des blocs (`blocks`) : ici paragraphe, titres et listes de l'éditeur,
 * puis un tableau que l'application remplit à l'impression (ni image ni saut de page).
 */
export const CustomBlock: Story = {
  name: 'Liste des blocs',
  args: { content: WITH_CUSTOM_BLOCK, onUpdate: () => undefined },
  render: () => (
    <div className="bg-muted/40 p-6">
      <DocumentEditor
        content={WITH_CUSTOM_BLOCK}
        onUpdate={() => undefined}
        variables={trainingVariables}
        blocks={['paragraph', 'headings', 'bulletList', 'orderedList', SUMMARY_TABLE]}
        className="h-[calc(100svh-3rem)]"
      />
    </div>
  ),
};
