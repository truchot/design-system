import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link, Video } from '../icons';
import { GoogleFavicon } from '../display/google-favicon';
import { PrefixedInput } from './prefixed-input';

const meta = {
  title: 'Molécules/PrefixedInput',
  component: PrefixedInput,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof PrefixedInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Une icône en préfixe, comme la loupe d'un champ de recherche */
export const WithIcon: Story = {
  args: {
    leading: <Video />,
    type: 'url',
    placeholder: 'https://meet.google.com/…',
  },
};

/** Un logo en préfixe : le favicon de l'outil reconnu dans la valeur */
export const WithFavicon: Story = {
  args: {
    leading: <GoogleFavicon url="https://meet.google.com" alt="" className="rounded-sm" />,
    type: 'url',
    defaultValue: 'https://meet.google.com/abc-defg-hij',
  },
};

/** Désactivé */
export const Disabled: Story = {
  args: {
    leading: <Link />,
    placeholder: 'https://…',
    disabled: true,
  },
};
