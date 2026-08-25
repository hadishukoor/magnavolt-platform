import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import { Wrench, PlusCircle, Zap, FileText, Receipt, Package, PhoneCall } from 'lucide-react';

const navItems = [
  { label: 'Assigned Jobs', path: ROUTES.TECH.JOBS, icon: Wrench },
  { label: 'New Normal Service', path: ROUTES.TECH.JOB_NEW, icon: PlusCircle },
  { label: 'Quick Fix Rapid Service', path: ROUTES.TECH.QUICK_FIX, icon: Zap },
  { label: 'Commercial Quotations', path: ROUTES.TECH.QUOTATIONS, icon: FileText },
  { label: 'Invoices & Payments', path: ROUTES.TECH.INVOICES, icon: Receipt },
  { label: 'Spare Parts Catalog', path: ROUTES.TECH.PARTS, icon: Package },
];

export function TechnicianSidebar() {
  return (
    <aside className="hidden md:flex flex-col w-64 h-full bg-slate-900 text-slate-200 border-r border-slate-800 flex-shrink-0 z-20 font-sans">
      {/* Navigation Section */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Field Operations
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-slate-800/80 text-white font-semibold shadow-sm border-l-4 border-[#E09C47]'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 flex-shrink-0 transition-colors ${
                      isActive ? 'text-[#E09C47]' : 'text-slate-400 group-hover:text-white'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Field Support / Dispatch Hotline Footer */}
      <div className="p-3.5 border-t border-slate-800 bg-slate-950/60">
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 text-xs">
          <div className="font-bold text-slate-200 flex items-center space-x-2">
            <PhoneCall className="h-4 w-4 text-[#E09C47]" />
            <span>Central Dispatch</span>
          </div>
          <p className="mt-1 text-slate-400 text-[11px] leading-relaxed">
            Technical escalation & warehouse parts support.
          </p>
          <a
            href="tel:+971559620032"
            className="mt-2.5 block text-center py-1.5 rounded-lg bg-[#E09C47]/15 hover:bg-[#E09C47]/25 border border-[#E09C47]/30 text-[#E09C47] font-bold text-xs transition-colors"
          >
            +971 55 962 0032
          </a>
        </div>
      </div>
    </aside>
  );
}


