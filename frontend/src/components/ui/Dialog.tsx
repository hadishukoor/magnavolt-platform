import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Dialog({ isOpen, onClose, title, description, children, className }: DialogProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div className={cn("relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl border border-slate-200/90", className)}>
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 opacity-80 transition-all hover:bg-slate-100 hover:text-slate-700 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" />
        </button>
        <h2 id="dialog-title" className="text-lg font-bold text-slate-900 leading-tight tracking-tight mb-1">{title}</h2>
        {description && <p className="text-sm text-slate-500 mb-4">{description}</p>}
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
