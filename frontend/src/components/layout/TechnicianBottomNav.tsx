import { NavLink } from 'react-router-dom';
import { Wrench, Zap, Receipt, Package, FileText } from 'lucide-react';

const mobileNavItems = [
  { label: 'Jobs', path: '/tech/jobs', icon: Wrench },
  { label: 'Quotes', path: '/tech/quotations', icon: FileText },
  { label: 'Quick Fix', path: '/tech/quick-fix', icon: Zap, isAccent: true },
  { label: 'Invoices', path: '/tech/invoices', icon: Receipt },
  { label: 'Parts', path: '/tech/parts', icon: Package },
];

export function TechnicianBottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 flex items-center justify-around z-40 shadow-lg pb-safe">
      {mobileNavItems.map((item) => {
        const Icon = item.icon;
        if (item.isAccent) {
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center -mt-6 relative group px-2"
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`h-12 w-12 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
                      isActive
                        ? 'bg-[#E09C47] text-white ring-4 ring-white shadow-amber-500/40'
                        : 'bg-[#E09C47] hover:bg-[#CD832A] text-white shadow-amber-500/30'
                    }`}
                  >
                    <Icon className="h-6 w-6 fill-current text-white" />
                  </div>
                  <span
                    className={`text-[10px] font-bold mt-1 text-center tracking-tight ${
                      isActive ? 'text-[#E09C47] font-extrabold' : 'text-slate-600 font-semibold'
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        }

        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1.5 transition-colors ${
                isActive ? 'text-[#E09C47]' : 'text-slate-400 hover:text-slate-600'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : 'stroke-2'}`} />
                <span className={`text-[10px] mt-0.5 text-center ${isActive ? 'font-bold' : 'font-medium text-slate-400'}`}>
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

