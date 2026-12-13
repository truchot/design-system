import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { LanguageSwitcher } from './language-switcher';

const meta = {
  title: 'Molécules/LanguageSwitcher',
  component: LanguageSwitcher,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof LanguageSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

function Controlled({ locales, display }: { locales: string[]; display?: 'auto' | 'segmented' | 'select' }) {
  const [value, setValue] = useState(locales[0]);
  return <LanguageSwitcher locales={locales} value={value} onValueChange={setValue} label="Langue" display={display} />;
}

/** Deux langues : des boutons, chaque langue nommée dans sa propre langue. */
export const DeuxLangues: Story = {
  args: { locales: ['fr', 'en'], value: 'fr', onValueChange: () => {}, label: 'Langue' },
  render: () => <Controlled locales={['fr', 'en']} />,
};

/** Au-delà de trois langues, une liste. */
export const PlusieursLangues: Story = {
  args: { locales: ['fr', 'en', 'de', 'es', 'pt-BR'], value: 'fr', onValueChange: () => {}, label: 'Langue' },
  render: () => <Controlled locales={['fr', 'en', 'de', 'es', 'pt-BR']} />,
};

/** La liste forcée, même pour deux langues. */
export const ListeForcee: Story = {
  args: { locales: ['fr', 'en'], value: 'fr', onValueChange: () => {}, label: 'Langue' },
  render: () => <Controlled locales={['fr', 'en']} display="select" />,
};

/** Pendant la sauvegarde du choix, l'application peut le désactiver. */
export const Desactive: Story = {
  args: { locales: ['fr', 'en'], value: 'en', onValueChange: () => {}, label: 'Language', disabled: true },
};
