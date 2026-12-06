import type { Meta, StoryObj } from '@storybook/react-vite';
import { Typography, Heading, Text, Caption, Code } from './typography';

const meta = {
  title: 'Atomes/Typography',
  component: Typography,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'label', 'caption', 'code', 'blockquote'],
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'],
    },
    weight: {
      control: 'select',
      options: ['light', 'normal', 'medium', 'semibold', 'bold', 'extrabold'],
    },
    color: {
      control: 'select',
      options: ['default', 'muted', 'primary', 'secondary', 'destructive', 'accent'],
    },
    align: {
      control: 'select',
      options: ['left', 'center', 'right', 'justify'],
    },
  },
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;
type RenderStory = StoryObj;

export const Default: Story = {
  args: {
    children: 'The quick brown fox jumps over the lazy dog.',
    variant: 'p',
    size: 'base',
  },
};

export const HeadingH1: RenderStory = {
  render: () => <Heading size="5xl">Heading H1</Heading>,
};

export const HeadingH2: RenderStory = {
  render: () => <Heading size="4xl">Heading H2</Heading>,
};

export const HeadingH3: RenderStory = {
  render: () => <Heading size="3xl">Heading H3</Heading>,
};

export const HeadingH4: RenderStory = {
  render: () => <Heading size="2xl">Heading H4</Heading>,
};

export const HeadingH5: RenderStory = {
  render: () => <Heading size="xl">Heading H5</Heading>,
};

export const HeadingH6: RenderStory = {
  render: () => <Heading size="lg">Heading H6</Heading>,
};

export const AllHeadings: RenderStory = {
  render: () => (
    <div className="space-y-4">
      <Heading size="5xl">Heading 5xl</Heading>
      <Heading size="4xl">Heading 4xl</Heading>
      <Heading size="3xl">Heading 3xl</Heading>
      <Heading size="2xl">Heading 2xl</Heading>
      <Heading size="xl">Heading xl</Heading>
      <Heading size="lg">Heading lg</Heading>
    </div>
  ),
};

export const TextSizes: RenderStory = {
  render: () => (
    <div className="space-y-3">
      <Text size="xs">Text xs - The quick brown fox</Text>
      <Text size="sm">Text sm - The quick brown fox</Text>
      <Text size="base">Text base - The quick brown fox</Text>
      <Text size="lg">Text lg - The quick brown fox</Text>
      <Text size="xl">Text xl - The quick brown fox</Text>
    </div>
  ),
};

export const CaptionExample: RenderStory = {
  render: () => <Caption>This is a caption text, smaller and muted.</Caption>,
};

export const CodeExample: RenderStory = {
  render: () => (
    <Text>
      Use the <Code>npm install</Code> command to install dependencies.
    </Text>
  ),
};

export const ColorDefault: Story = {
  args: {
    children: 'Default color text',
    color: 'default',
  },
};

export const ColorMuted: Story = {
  args: {
    children: 'Muted color text',
    color: 'muted',
  },
};

export const ColorDestructive: Story = {
  args: {
    children: 'Destructive color text',
    color: 'destructive',
  },
};

export const AllColors: RenderStory = {
  render: () => (
    <div className="space-y-2">
      <Typography color="default">Default color</Typography>
      <Typography color="muted">Muted color</Typography>
      <Typography color="primary">Primary color</Typography>
      <Typography color="secondary">Secondary color</Typography>
      <Typography color="destructive">Destructive color</Typography>
      <Typography color="accent">Accent color</Typography>
    </div>
  ),
};
