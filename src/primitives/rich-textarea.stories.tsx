import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { RichTextarea, type RichTextareaProps } from './rich-textarea';

function ControlledRichTextarea(props: RichTextareaProps) {
  const [value, setValue] = React.useState(props.value);
  return <RichTextarea {...props} value={value} onChange={setValue} />;
}

const meta = {
  title: 'Molécules/RichTextarea',
  component: RichTextarea,
  tags: ['autodocs'],
  render: (args) => <ControlledRichTextarea {...args} />,
  args: {
    value: '',
    onChange: () => {},
    'aria-label': 'Prérequis de la formation',
  },
  argTypes: {
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof RichTextarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: 'Exemple : connaissances de base en informatique, niveau B2 en anglais…',
  },
};

export const WithContent: Story = {
  args: {
    value: [
      '## Matériel',
      '',
      '- **Poste de travail** avec une connexion internet',
      '- Navigateur à jour',
      '',
      '## Connaissances',
      '',
      '1. Bases en informatique',
      '2. *Niveau B2* en anglais',
    ].join('\n'),
  },
};

export const Disabled: Story = {
  args: {
    value: 'Aucun prérequis nécessaire. Formation accessible à tous.',
    disabled: true,
  },
};
