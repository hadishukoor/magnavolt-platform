import { Zap } from 'lucide-react';

interface QuickFixBadgeProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md';
}

export function QuickFixBadge({ className = '', size = 'sm' }: QuickFixBadgeProps) {
  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[9px] gap-0.5',
    sm: 'px-2 py-0.5 text-[10px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
  }[size];

  const iconSizes = {
    xs: 'h-2.5 w-2.5',
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-black uppercase tracking-wider rounded-md bg-amber-400 text-slate-950 border border-amber-500 shadow-xs select-none ${sizeClasses} ${className}`}
      title="Processed via Quick Fix Rapid Service Workflow"
    >
      <Zap className={`${iconSizes} fill-slate-950 text-slate-950 shrink-0`} />
      <span>QUICK FIX</span>
    </span>
  );
}
