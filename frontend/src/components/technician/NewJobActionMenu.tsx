import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Zap, Wrench, ChevronDown } from 'lucide-react';
import { ROUTES } from '../../app/routes';

interface NewJobActionMenuProps {
  className?: string;
  buttonSize?: 'sm' | 'md' | 'lg';
}

export const NewJobActionMenu: React.FC<NewJobActionMenuProps> = ({
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative inline-block text-left w-full sm:w-auto ${className}`} ref={menuRef}>
      {/* 1. Trigger Button: Single Plus on left, "New Job" text, ChevronDown on right */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        data-testid="new-job-action-menu-button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="bg-brand-orange hover:bg-[#CD832A] active:scale-[0.98] text-white font-bold px-4 py-2 rounded-md shadow-sm flex items-center justify-between space-x-2 transition-all cursor-pointer w-full sm:w-auto"
      >
        <span className="flex items-center space-x-2">
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span className="text-xs tracking-tight">New Job</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* 2. Responsive Dropdown Container: Full width on mobile, anchored right-0 w-[360px] on desktop */}
      {isOpen && (
        <div
          data-testid="new-job-dropdown-menu"
          className="absolute left-0 right-0 sm:left-auto sm:right-0 mt-2 w-full sm:w-[360px] rounded-xl bg-white shadow-xl border border-slate-200 py-0 z-50 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden"
        >
          <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Select Job Workflow
            </span>
          </div>

          {/* 3 & 4. Workflow Cards with Soft Pill Badges */}
          <div>
            {/* Normal Service Request */}
            <button
              type="button"
              data-testid="menu-option-normal-service"
              onClick={() => {
                setIsOpen(false);
                navigate(ROUTES.TECH.JOB_NEW);
              }}
              className="p-4 flex items-start space-x-4 cursor-pointer hover:bg-slate-50 transition-colors border-b border-slate-100 w-full text-left group"
            >
              <div className="bg-slate-100 text-slate-700 p-2 rounded-md shrink-0 mt-0.5 group-hover:bg-slate-200 group-hover:text-slate-900 transition-colors">
                <Wrench className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                    Normal Service Request
                  </span>
                  <span className="bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wide shrink-0">
                    Full Flow
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Full service request workflow: Diagnosis → Quotation → Invoice → Payment.
                </p>
              </div>
            </button>

            {/* Quick Fix */}
            <button
              type="button"
              data-testid="menu-option-quick-fix"
              onClick={() => {
                setIsOpen(false);
                navigate(ROUTES.TECH.QUICK_FIX);
              }}
              className="p-4 flex items-start space-x-4 cursor-pointer hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 w-full text-left group"
            >
              <div className="bg-orange-100 text-brand-orange p-2 rounded-md shrink-0 mt-0.5 group-hover:bg-orange-200 group-hover:text-[#CD832A] transition-colors">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                    Quick Fix
                  </span>
                  <span className="bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wide shrink-0">
                    Fast POS
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Immediate, simple service with rapid point-of-sale invoicing and direct payment.
                </p>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Also export as NewJobDropdown for naming parity
export const NewJobDropdown = NewJobActionMenu;
