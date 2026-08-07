import React from 'react';
import { cn } from '../../lib/utils';

export type LogoVariant = 'horizontal' | 'horizontal-reverse' | 'primary' | 'icon' | 'icon-reverse';

interface MagnavoltLogoProps {
  variant?: LogoVariant;
  className?: string;
  height?: number | string;
  altText?: string;
}

export function MagnavoltLogo({
  variant = 'horizontal',
  className,
  height = 36,
  altText = 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C',
}: MagnavoltLogoProps) {
  let logoSrc = '/assets/logo/horizontal/magnavolt-horizontal.svg';

  switch (variant) {
    case 'horizontal-reverse':
      logoSrc = '/assets/logo/horizontal/magnavolt-horizontal-reverse.svg';
      break;
    case 'primary':
      logoSrc = '/assets/logo/primary/magnavolt-primary.svg';
      break;
    case 'icon':
      logoSrc = '/assets/logo/icon/magnavolt-icon.svg';
      break;
    case 'icon-reverse':
      logoSrc = '/assets/logo/icon/magnavolt-icon-reverse.svg';
      break;
    default:
      logoSrc = '/assets/logo/horizontal/magnavolt-horizontal.svg';
      break;
  }

  return (
    <img
      src={logoSrc}
      alt={altText}
      style={{ height: typeof height === 'number' ? `${height}px` : height }}
      className={cn('object-contain select-none transition-opacity duration-200', className)}
    />
  );
}
