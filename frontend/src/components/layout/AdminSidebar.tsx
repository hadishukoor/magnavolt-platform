import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUiStore } from '../../store/useUiStore';
import { MagnavoltLogo } from '../common/MagnavoltLogo';
import {
  LayoutDashboard,
  Wrench,
  FileText,
  Receipt,
  Package,
  ShoppingBag,
  Users,
  Building,
  UserCheck,
  Settings,
  ShieldCheck,
  History,
  ChevronLeft,
  X,
  Landmark,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Executive Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Service Requests', path: '/admin/servicerequests', icon: Wrench },
      { label: 'Spare Parts Catalog', path: '/admin/parts', icon: Package },
      { label: 'Spare Parts Orders', path: '/admin/parts-orders', icon: ShoppingBag },
    ],
  },
  {
    title: 'Commercial & Finance',
    items: [
      { label: 'Quotations Engine', path: '/admin/quotations', icon: FileText },
      { label: 'Invoices & Billing', path: '/admin/invoices', icon: Receipt },
      { label: 'Financial Hub & SOA', path: '/admin/financial', icon: Landmark },
    ],
  },
  {
    title: 'Clients & Assets',
    items: [
      { label: 'Customer Directory', path: '/admin/customers', icon: UserCheck },
      { label: 'Commercial Accounts', path: '/admin/companies', icon: Building },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Staff Directory', path: '/admin/staff', icon: Users },
      { label: 'Company Settings', path: '/admin/settings', icon: Settings },
      { label: 'Active Sessions', path: '/admin/sessions', icon: ShieldCheck },
      { label: 'Audit Activity Logs', path: '/admin/auditlogs', icon: History },
    ],
  },
];

export function AdminSidebar() {
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUiStore();
  const location = useLocation();

  useEffect(() => {
    // Auto-close mobile drawer on route navigation on mobile viewports
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, [location.pathname, setSidebarOpen]);

  return (
    <>
      {/* Desktop & Tablet Permanent / Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col h-full bg-slate-900 text-slate-200 border-r border-slate-800 transition-all duration-300 flex-shrink-0 z-30 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Sidebar Header Logo */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-slate-800 bg-slate-950">
          <Link to="/admin/dashboard" className="flex items-center space-x-3 overflow-hidden">
            {sidebarOpen ? (
              <MagnavoltLogo variant="reverse" height={38} />
            ) : (
              <MagnavoltLogo variant="reverseIcon" height={32} />
            )}
          </Link>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none transition-colors cursor-pointer"
            title={sidebarOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
          >
            <ChevronLeft className={`h-4 w-4 transition-transform duration-300 ${!sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-4">
          {navSections.map((section, idx) => (
            <div key={section.title} className="space-y-1">
              {sidebarOpen ? (
                <div className="px-3 pt-1 pb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {section.title}
                </div>
              ) : idx > 0 ? (
                <div className="my-2 border-t border-slate-800/80" />
              ) : null}

              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== '/admin/dashboard' &&
                    location.pathname.startsWith(`${item.path}/`));

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    title={!sidebarOpen ? item.label : undefined}
                    className={`group flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-magnavolt-navy text-white font-semibold shadow-md border-l-4 border-magnavolt-accent'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 flex-shrink-0 transition-colors ${
                        isActive ? 'text-magnavolt-accent' : 'text-slate-400 group-hover:text-white'
                      }`}
                    />
                    {sidebarOpen && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        {sidebarOpen && (
          <div className="p-3 border-t border-slate-800 text-[10px] text-slate-400 text-center bg-slate-950/50">
            MAGNAVOLT Technical Services
          </div>
        )}
      </aside>

      {/* Mobile Off-Canvas Drawer Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />

          {/* Drawer Content */}
          <div className="relative w-72 max-w-[80vw] bg-slate-900 text-slate-200 flex flex-col h-full shadow-2xl border-r border-slate-800 z-10 animate-in slide-in-from-left duration-200">
            <div className="h-20 flex items-center justify-between px-4 border-b border-slate-800 bg-slate-950">
              <Link to="/admin/dashboard" className="flex items-center space-x-3" onClick={() => setSidebarOpen(false)}>
                <MagnavoltLogo variant="reverse" height={38} />
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {navSections.map((section) => (
                <div key={section.title} className="space-y-1">
                  <div className="px-3 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {section.title}
                  </div>
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      location.pathname === item.path ||
                      (item.path !== '/admin/dashboard' &&
                        location.pathname.startsWith(`${item.path}/`));

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-magnavolt-navy text-white font-semibold border-l-4 border-magnavolt-accent'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${isActive ? 'text-magnavolt-accent' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-800 text-[11px] text-slate-400 bg-slate-950">
              © 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C
            </div>
          </div>
        </div>
      )}
    </>
  );
}
