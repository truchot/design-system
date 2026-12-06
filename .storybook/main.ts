import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  // Les gabarits d'envoi que l'éditeur d'e-mails charge dans son iframe (même origine).
  staticDirs: ['./public'],
  framework: { name: '@storybook/react-vite', options: {} },
};

export default config;
