import React from 'react';
import { Zap } from 'lucide-react';

interface QuickFixBadgeProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md';
  showIcon?: boolean;
}

export function QuickFixBadge({
  className = '',
  size = 'sm',
  showIcon = true,
}: QuickFixBadgeProps) {
  const sizeClasses = {
    xs: 'px-2 py-0.5 text-[10px] space-x-1',
    sm: 'px-3 py-1 text-xs space-x-1.5',
    md: 'px-3.5 py-1.5 text-xs space-x-2',
  }[size];

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
  }[size];

  return (
    <div
      className={`inline-flex items-center bg-orange-50 border border-orange-200 text-orange-700 rounded-md font-bold uppercase tracking-wide shrink-0 select-none ${sizeClasses} ${className}`}
      title="Quick Fix Rapid Invoicing & Service Execution"
    >
      {showIcon && (
        <Zap className={`${iconSizes} fill-current text-orange-700 shrink-0`} />
      )}
      <span>QUICK FIX</span>
    </div>
  );
}
