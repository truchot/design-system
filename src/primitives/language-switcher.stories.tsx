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

function Controlled({ locales, label = 'Langue' }: { locales: string[]; label?: string }) {
  const [value, setValue] = useState(locales[0]);
  return <LanguageSwitcher locales={locales} value={value} onValueChange={setValue} label={label} />;
}

/** Deux langues : le bouton montre le code, le menu les noms, chacun dans sa langue. */
export const DeuxLangues: Story = {
  args: { locales: ['fr', 'en'], value: 'fr', onValueChange: () => {}, label: 'Langue' },
  render: () => <Controlled locales={['fr', 'en']} />,
};

/** Autant de langues qu'il en faut : le bouton ne grandit pas. */
export const PlusieursLangues: Story = {
  args: { locales: ['fr', 'en', 'de', 'es', 'pt-BR'], value: 'fr', onValueChange: () => {}, label: 'Langue' },
  render: () => <Controlled locales={['fr', 'en', 'de', 'es', 'pt-BR']} />,
};

/** Pendant la sauvegarde du choix, l'application peut le désactiver. */
export const Desactive: Story = {
  args: { locales: ['fr', 'en'], value: 'en', onValueChange: () => {}, label: 'Language', disabled: true },
};
