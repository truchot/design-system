'use client';

import React from 'react';
import { cn } from '../utils';

interface GoogleFaviconProps {
  /**
   * URL du site dont on veut afficher le favicon
   */
  url: string;

  /**
   * Taille du favicon (en pixels pour l'API Google)
   * @default 64
   */
  size?: number;

  /**
   * Classes CSS supplémentaires
   */
  className?: string;

  /**
   * Texte alternatif pour l'image
   */
  alt?: string;

  /**
   * Affiché à la place du favicon quand il ne se charge pas (réseau bloqué,
   * site inconnu de Google). Sans lui, l'image cassée reste visible.
   */
  fallback?: React.ReactNode;
}

/**
 * Composant qui affiche le favicon d'un site web en utilisant l'API Google Favicon
 *
 * @example
 * <GoogleFavicon url="https://edusign.com" />
 * <GoogleFavicon url="https://example.com" size={32} className="rounded-sm" />
 */
export function GoogleFavicon({
  url,
  size = 64,
  className,
  alt,
  fallback
}: GoogleFaviconProps) {
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null);

  // Construire l'URL de l'API Google Favicon
  const faviconUrl = `https://www.google.com/s2/favicons?sz=${size}&domain_url=${url}`;

  if (fallback !== undefined && failedUrl === url) return <>{fallback}</>;

  return (
    <img
      onError={fallback !== undefined ? () => setFailedUrl(url) : undefined}
      src={faviconUrl}
      alt={alt ?? `Favicon de ${url}`}
      className={cn('rounded-full', className)}
    />
  );
}
