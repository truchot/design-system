'use client';

import { Avatar, AvatarFallback, AvatarImage } from '../primitives/avatar';
import { cn } from '../utils';

export interface UserCardProps {
  user: {
    id?: string;
    name: string;
    email: string | { value: string };
    image?: string | null;
    avatar?: string; // Support pour différents formats d'avatar
  };
  avatarSize?: 'sm' | 'md' | 'lg';
  showEmail?: boolean;
  className?: string;
  avatarClassName?: string;
  textClassName?: string;
  children?: React.ReactNode; // Pour ajouter des éléments personnalisés (actions, rôles, etc.)
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const avatarSizes = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10'
};

export function UserCard({
  user,
  avatarSize = 'md',
  showEmail = true,
  className,
  avatarClassName,
  textClassName,
  children
}: UserCardProps) {
  const avatarSrc = user.image || user.avatar;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Avatar className={cn(avatarSizes[avatarSize], "rounded-lg", avatarClassName)}>
        <AvatarImage
          src={avatarSrc || undefined}
          alt={user.name}
        />
        <AvatarFallback className="rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
          {getInitials(user.name) || '?'}
        </AvatarFallback>
      </Avatar>

      <div className={cn("flex-1 min-w-0", textClassName)}>
        <div className="font-medium text-sm truncate">
          {user.name}
        </div>
        {showEmail && (
          <div className="text-sm text-muted-foreground truncate">
            {typeof user.email === 'string' ? user.email : user.email.value}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
