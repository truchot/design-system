import type { Meta, StoryObj } from '@storybook/react-vite';
import { Video } from '../icons';
import { GoogleFavicon } from './google-favicon';

const meta = {
  title: 'Atomes/GoogleFavicon',
  component: GoogleFavicon,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof GoogleFavicon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    url: 'https://google.com',
  },
};

export const CustomSize: Story = {
  args: {
    url: 'https://github.com',
    size: 32,
  },
};

export const WithCustomClass: Story = {
  args: {
    url: 'https://vercel.com',
    size: 48,
    className: 'rounded-sm shadow-md',
  },
};

/** Repli affiché à la place du favicon quand il ne se charge pas (réseau bloqué…) */
export const WithFallback: Story = {
  args: {
    url: 'https://zoom.us',
    size: 32,
    className: 'size-4 rounded-sm',
    fallback: <Video className="size-4 text-muted-foreground" />,
  },
};
