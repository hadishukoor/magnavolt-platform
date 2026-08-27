import React from 'react';
import { cn } from '../../lib/utils';

export type LogoVariant = 'primary' | 'reverse' | 'icon' | 'reverseIcon' | 'stacked-primary' | 'stacked-reverse';

export interface MagnavoltLogoProps {
  variant?: LogoVariant;
  isStacked?: boolean;
  format?: 'svg' | 'png';
  height?: number | string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  altText?: string;
}

export function MagnavoltLogo({
  variant = 'primary',
  isStacked = false,
  format = 'svg',
  height,
  size,
  className,
  altText = 'MAGNAVOLT Technical Services L.L.C - S.P.C',
}: MagnavoltLogoProps) {
  const ext = format === 'png' ? 'png' : 'svg';
  let logoSrc = `/assets/logo/primary/primary.${ext}`;

  if (variant === 'reverse') {
    // Reverse (Light/White) logo with gold emblem for dark backgrounds
    logoSrc = isStacked ? `/assets/logo/primary/primaryStacked.${ext}` : `/assets/logo/primary/primary.${ext}`;
  } else if (variant === 'primary') {
    // Primary (Dark Navy) logo with gold emblem for light backgrounds
    logoSrc = isStacked ? `/assets/logo/primary/reverseStacked.${ext}` : `/assets/logo/primary/reverse.${ext}`;
  } else if (variant === 'icon') {
    // Primary (Dark Navy) standalone icon for light backgrounds
    logoSrc = `/assets/logo/icon/reverseIcon.${ext}`;
  } else if (variant === 'reverseIcon') {
    // Reverse (Light/White) standalone icon with gold emblem for dark navy backgrounds
    logoSrc = `/assets/logo/icon/icon.${ext}`;
  } else if (variant === 'stacked-reverse') {
    logoSrc = `/assets/logo/stacked/newPrimaryStacked.${ext}`;
  } else if (variant === 'stacked-primary') {
    logoSrc = `/assets/logo/stacked/newStackedReverse.${ext}`;
  }

  // Preset sizes if height is not explicitly passed
  let computedHeight = height;
  if (!computedHeight && size) {
    switch (size) {
      case 'sm':
        computedHeight = (variant === 'icon' || variant === 'reverseIcon') ? 28 : isStacked ? 48 : 32;
        break;
      case 'md':
        computedHeight = (variant === 'icon' || variant === 'reverseIcon') ? 36 : isStacked ? 64 : 44;
        break;
      case 'lg':
        computedHeight = (variant === 'icon' || variant === 'reverseIcon') ? 44 : isStacked ? 80 : 56;
        break;
      case 'xl':
        computedHeight = (variant === 'icon' || variant === 'reverseIcon') ? 60 : isStacked ? 100 : 72;
        break;
    }
  }

  if (!computedHeight) {
    computedHeight = (variant === 'icon' || variant === 'reverseIcon') ? 36 : isStacked ? 64 : 44;
  }

  return (
    <img
      src={logoSrc}
      alt={altText}
      style={{
        height: typeof computedHeight === 'number' ? `${computedHeight}px` : computedHeight,
        width: 'auto',
      }}
      className={cn('object-contain shrink-0 select-none transition-opacity duration-200', className)}
    />
  );
}

