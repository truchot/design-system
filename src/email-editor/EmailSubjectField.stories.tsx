import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { EmailSubjectField, EmailSubjectValue } from './EmailSubjectField';

/**
 * L'objet de l'e-mail : une ligne où les variables sont des pastilles, comme
 * dans le corps. Il se saisit au-dessus du gabarit et n'apparaît pas dans
 * l'e-mail. `EmailSubjectValue` l'affiche en lecture seule.
 *
 * **Se compose de** : `EmailSubjectInput` (un petit éditeur TipTap d'une
 * ligne), `Button` et `DropdownMenu` pour insérer une variable.
 */
const meta = {
  title: 'Organismes/Éditeurs/Éditeur d’e-mails/Objet',
  component: EmailSubjectField,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof EmailSubjectField>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIABLES = [
  { key: 'firstName', label: 'Prénom' },
  { key: 'trainingTitle', label: 'Intitulé de la formation' },
];

function Example({ withVariables }: { withVariables: boolean }) {
  const [value, setValue] = React.useState('Votre formation {{trainingTitle}} commence lundi');
  const labelId = React.useId();
  return (
    <div className="grid w-[480px] gap-2">
      <label id={labelId} className="text-sm font-medium">
        Objet
      </label>
      <EmailSubjectField value={value} onChange={setValue} variables={withVariables ? VARIABLES : []} labelledBy={labelId} placeholder="L’objet de l’e-mail" />
      <p className="text-xs text-muted-foreground">Ce que l’application reçoit : {value}</p>
    </div>
  );
}

const args = { value: '', onChange: () => undefined, variables: [], labelledBy: '' };

/** Avec le bouton des variables, à droite du champ. */
export const Default: Story = {
  name: 'Avec variables',
  args,
  render: () => <Example withVariables />,
};

/** Sans variables : un simple champ. */
export const WithoutVariables: Story = {
  name: 'Sans variables',
  args,
  render: () => <Example withVariables={false} />,
};

/** En lecture seule. */
export const ReadOnly: Story = {
  name: 'Lecture seule',
  args,
  render: () => {
    const labelId = 'subject-label';
    return (
      <div className="grid w-[480px] gap-2">
        <span id={labelId} className="text-sm font-medium">
          Objet
        </span>
        <EmailSubjectValue labelledBy={labelId}>Votre formation commence lundi</EmailSubjectValue>
      </div>
    );
  },
};
