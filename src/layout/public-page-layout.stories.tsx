import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../primitives/button';
import { StoryIllustration } from '../_stories/illustration';
import { PublicPageLayout } from './public-page-layout';

const meta = {
  title: 'Templates/PublicPageLayout',
  component: PublicPageLayout,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PublicPageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    illustration: <StoryIllustration />,
    title: (
      <>
        Vous avez été invité(e) à rejoindre <strong>Comptalia Conseil</strong>
      </>
    ),
    description: "Connectez-vous pour accepter automatiquement l'invitation et accéder à votre organisation.",
    children: <Button className="w-full">Continuer</Button>,
    legalLinks: [
      { label: 'Mentions légales', href: 'https://www.example.com/mentions-legales/' },
      { label: 'CGU', href: 'https://www.example.com/cgu/' },
    ],
  },
};
