import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Search,
  Users,
  BookOpen,
  Calendar,
  FileText,
  Lock,
  Euro,
  GraduationCap,
} from '../icons';
import { ModuleIcon } from './module-icon';

const meta = {
  title: 'Atomes/ModuleIcon',
  component: ModuleIcon,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** Taille par défaut (md = 32px) */
export const Default: Story = {
  args: {
    icon: Search,
  },
};

/** Les 3 tailles disponibles */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <ModuleIcon icon={Search} size="sm" />
        <span className="text-xs text-muted-foreground">sm (24px)</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <ModuleIcon icon={Users} size="md" />
        <span className="text-xs text-muted-foreground">md (32px)</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <ModuleIcon icon={BookOpen} size="lg" />
        <span className="text-xs text-muted-foreground">lg (40px)</span>
      </div>
    </div>
  ),
};

/** État disabled : fond transparent + bordure */
export const Disabled: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <ModuleIcon icon={Lock} disabled size="sm" />
        <span className="text-xs text-muted-foreground">sm</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <ModuleIcon icon={Euro} disabled size="md" />
        <span className="text-xs text-muted-foreground">md</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <ModuleIcon icon={FileText} disabled size="lg" />
        <span className="text-xs text-muted-foreground">lg</span>
      </div>
    </div>
  ),
};

/** Galerie de toutes les icônes workflow courantes */
export const IconGallery: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <ModuleIcon icon={Search} />
      <ModuleIcon icon={Users} />
      <ModuleIcon icon={BookOpen} />
      <ModuleIcon icon={Calendar} />
      <ModuleIcon icon={Euro} />
      <ModuleIcon icon={FileText} />
      <ModuleIcon icon={GraduationCap} />
    </div>
  ),
};
