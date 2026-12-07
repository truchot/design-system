import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { LinkTargetField, linkTargetError } from './LinkTargetField';

/**
 * La cible d'un lien ou d'un bouton, partagée par les fenêtres Lien et
 * Bouton. Sans variable de lien, un champ d'adresse ; avec, une liste où
 * l'adresse web, si elle est permise, est le dernier choix. `linkTargetError`
 * dit ce qui ne va pas, avec la même règle que la normalisation du contenu.
 *
 * **Se compose de** : `Field`, `FieldLabel`, `Input`, `Select`.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Cible d’un lien',
  component: LinkTargetField,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof LinkTargetField>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIABLES = [
  { key: 'accessUrl', label: 'Lien d’accès à l’espace', isLink: true },
  { key: 'signatureUrl', label: 'Lien de signature', isLink: true },
];

function Example({ initial, allowHttps, withVariables }: { initial: string; allowHttps: boolean; withVariables: boolean }) {
  const [value, setValue] = React.useState(initial);
  const linkVariables = withVariables ? VARIABLES : [];
  const error = linkTargetError(value, { allowHttps, linkVariables });
  return (
    <div className="grid w-80 gap-3">
      <LinkTargetField label="Adresse du lien" value={value} onChange={setValue} invalid={error !== null} allowHttps={allowHttps} linkVariables={linkVariables} />
      <p className="text-xs text-muted-foreground">{error ?? 'Cible acceptée.'}</p>
    </div>
  );
}

const args = { label: 'Adresse du lien', value: '', onChange: () => undefined, invalid: false, allowHttps: true, linkVariables: [] };

/** Une adresse web. */
export const Https: Story = {
  name: 'Adresse web',
  args,
  render: () => <Example initial="https://www.example.com" allowHttps withVariables={false} />,
};

/** Une adresse refusée : ni `http://`, ni `mailto:`. */
export const Refused: Story = {
  name: 'Adresse refusée',
  args,
  render: () => <Example initial="http://www.example.com" allowHttps withVariables={false} />,
};

/** Des variables de lien, et l'adresse web en dernier choix. */
export const WithVariables: Story = {
  name: 'Variables de lien et adresse web',
  args,
  render: () => <Example initial="{{accessUrl}}" allowHttps withVariables />,
};

/** Des variables de lien seules (un bouton en `link-variables`). */
export const VariablesOnly: Story = {
  name: 'Variables de lien seules',
  args,
  render: () => <Example initial="{{accessUrl}}" allowHttps={false} withVariables />,
};
