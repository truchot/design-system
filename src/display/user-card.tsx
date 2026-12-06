'use client';

import { Avatar } from '../primitives/avatar';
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
      {/* Les initiales héritent de la taille du texte autour, comme avant l'Avatar unique. */}
      <Avatar
        name={user.name}
        fallback="?"
        src={avatarSrc || undefined}
        size={avatarSize}
        shape="rounded"
        className={cn("border-0 bg-sidebar-accent font-normal text-sidebar-accent-foreground [&_[data-slot=avatar-fallback]]:text-[length:inherit]", avatarClassName)}
      />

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
