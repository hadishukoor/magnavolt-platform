import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 border',
  {
    variants: {
      variant: {
        default: 'bg-slate-900 text-white border-slate-900',
        secondary: 'bg-slate-100 text-slate-800 border-slate-200',
        outline: 'border-slate-300 text-slate-700 bg-white',
        destructive: 'bg-rose-50 text-rose-700 border-rose-200/90',
        success: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
        warning: 'bg-amber-50 text-amber-800 border-amber-200/90',
        info: 'bg-sky-50 text-sky-700 border-sky-200/90',
        neutral: 'bg-slate-100 text-slate-700 border-slate-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

