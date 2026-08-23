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
  buttonSize = 'md',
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

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-xs',
    lg: 'px-5 py-2.5 text-sm',
  }[buttonSize];

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        data-testid="new-job-action-menu-button"
        className={`inline-flex items-center space-x-1.5 bg-brand-orange hover:bg-[#c98b3c] text-white font-extrabold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer ${sizeClasses}`}
      >
        <Plus className="h-4 w-4 stroke-[3]" />
        <span>+ NEW JOB</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          data-testid="new-job-dropdown-menu"
          className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="px-3.5 py-2 border-b border-slate-100 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              Select Job Workflow
            </span>
          </div>

          {/* Option 1: Normal Service */}
          <button
            type="button"
            data-testid="menu-option-normal-service"
            onClick={() => {
              setIsOpen(false);
              navigate(ROUTES.TECH.JOB_NEW);
            }}
            className="w-full text-left px-3.5 py-3 hover:bg-slate-50 flex items-start space-x-3 transition-colors group cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-slate-900 text-amber-400 group-hover:bg-brand-orange group-hover:text-white transition-colors shrink-0 mt-0.5">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-xs font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                  Normal Service Request
                </span>
                <span className="text-[9px] font-extrabold px-1.5 py-0.2 bg-blue-50 text-blue-700 rounded border border-blue-200">
                  Full Flow
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                Intake new work order with on-site diagnosis, quotations, parts & customer approval.
              </p>
            </div>
          </button>

          {/* Option 2: Quick Fix */}
          <button
            type="button"
            data-testid="menu-option-quick-fix"
            onClick={() => {
              setIsOpen(false);
              navigate(ROUTES.TECH.QUICK_FIX);
            }}
            className="w-full text-left px-3.5 py-3 hover:bg-amber-50/50 flex items-start space-x-3 transition-colors group cursor-pointer border-t border-slate-100"
          >
            <div className="p-2 rounded-xl bg-amber-100 text-brand-orange group-hover:bg-amber-500 group-hover:text-white transition-colors shrink-0 mt-0.5">
              <Zap className="h-4 w-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-xs font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                  ⚡ Quick Fix (Immediate Billing)
                </span>
                <span className="text-[9px] font-extrabold px-1.5 py-0.2 bg-amber-50 text-amber-800 rounded border border-amber-200">
                  Fast POS
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                Instant one-step invoice & payment completion for simple immediate repairs.
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
