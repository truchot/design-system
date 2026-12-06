import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, Mail, Plus } from '../icons';
import { Button, ButtonCircleIcon } from './button';

const meta = {
  title: 'Atomes/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon'],
    },
    disabled: {
      control: 'boolean',
    },
    asChild: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Button',
    variant: 'default',
    size: 'default',
  },
};

export const Destructive: Story = {
  args: {
    children: 'Delete',
    variant: 'destructive',
  },
};

export const Outline: Story = {
  args: {
    children: 'Outline',
    variant: 'outline',
  },
};

export const Secondary: Story = {
  args: {
    children: 'Secondary',
    variant: 'secondary',
  },
};

export const Ghost: Story = {
  args: {
    children: 'Ghost',
    variant: 'ghost',
  },
};

export const Link: Story = {
  args: {
    children: 'Link Button',
    variant: 'link',
  },
};

export const Small: Story = {
  args: {
    children: 'Small',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    children: 'Large',
    size: 'lg',
  },
};

/** Les quatre tailles côte à côte : hauteur, marge et rayon croissent ensemble. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      {(['xs', 'sm', 'default', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          <Button {...args} size={size}>Continuer</Button>
          <Button {...args} size={size}>
            <Plus />
            Ajouter
          </Button>
          <Button {...args} size={size}>
            Suivant
            <ButtonCircleIcon>
              <ArrowRight />
            </ButtonCircleIcon>
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const Icon: Story = {
  args: {
    size: 'icon',
    'aria-label': 'Add',
  },
  render: (args) => (
    <Button {...args}>
      <Plus />
    </Button>
  ),
};

export const WithIcon: Story = {
  args: {
    variant: 'default',
  },
  render: (args) => (
    <Button {...args}>
      <Mail />
      Send Email
    </Button>
  ),
};

export const Disabled: Story = {
  args: {
    children: 'Disabled',
    disabled: true,
  },
};

/**
 * Icône ronde (`ButtonCircleIcon`) : elle se loge, concentrique, dans
 * l'extrémité du bouton. Le côté texte garde sa marge, 1,5 fois le blanc
 * vertical, quel que soit le côté de l'icône, et sans icône.
 */
export const WithCircleIcon: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <Button {...args} size={size}>
            <ButtonCircleIcon>
              <Mail />
            </ButtonCircleIcon>
            Envoyer
          </Button>
          <Button {...args} size={size}>
            Continuer
            <ButtonCircleIcon>
              <ArrowRight />
            </ButtonCircleIcon>
          </Button>
          <Button {...args} size={size}>
            <Mail />
            Icône nue
          </Button>
          <Button {...args} size={size}>
            Sans icône
          </Button>
          <Button {...args} size={size} variant="outline">
            <ButtonCircleIcon>
              <Plus />
            </ButtonCircleIcon>
            Ajouter
          </Button>
        </div>
      ))}
    </div>
  ),
};
