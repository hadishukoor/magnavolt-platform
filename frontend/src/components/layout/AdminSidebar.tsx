import { Link, useLocation } from 'react-router-dom';
import { useUiStore } from '../../store/useUiStore';
import {
  LayoutDashboard,
  Wrench,
  FileText,
  Receipt,
  Package,
  Users,
  Building,
  UserCheck,
  Cog,
  History,
  ShieldCheck,
  ChevronLeft,
  X,
} from 'lucide-react';

const navItems = [
  { label: 'Executive Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Service Requests', path: '/admin/servicerequests', icon: Wrench },
  { label: 'Quotations Engine', path: '/admin/quotations', icon: FileText },
  { label: 'Invoices Billing', path: '/admin/invoices', icon: Receipt },
  { label: 'Spare Parts Catalog', path: '/admin/parts', icon: Package },
  { label: 'Staff Directory', path: '/admin/staff', icon: Users },
  { label: 'Customer Directory', path: '/admin/customers', icon: UserCheck },
  { label: 'Commercial Accounts', path: '/admin/companies', icon: Building },
  { label: 'Equipment Fleet', path: '/admin/equipment', icon: Cog },
  { label: 'Audit Activity Logs', path: '/admin/auditlogs', icon: History },
];

export function AdminSidebar() {
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUiStore();
  const location = useLocation();

  return (
    <>
      {/* Desktop & Tablet Permanent / Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-slate-900 text-slate-200 border-r border-slate-800 transition-all duration-300 flex-shrink-0 z-30 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Sidebar Header Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 bg-slate-950">
          <Link to="/admin/dashboard" className="flex items-center space-x-3 overflow-hidden">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-magnavolt-navy border border-slate-700 shadow-sm">
              <ShieldCheck className="h-5 w-5 text-magnavolt-accent" />
            </div>
            {sidebarOpen && (
              <div className="flex flex-col leading-none">
                <span className="text-base font-black tracking-tight text-white">MAGNAVOLT</span>
                <span className="text-[9px] font-semibold text-slate-400 tracking-wider uppercase mt-0.5">
                  Technical Admin
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none transition-colors"
            title={sidebarOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
          >
            <ChevronLeft className={`h-4 w-4 transition-transform duration-300 ${!sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Navigation Entries */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {sidebarOpen && (
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Navigation Menu
            </div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                title={!sidebarOpen ? item.label : undefined}
                className={`group flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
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

        {/* Sidebar Footer System Status */}
        {sidebarOpen && (
          <div className="p-4 border-t border-slate-800 text-[10px] text-slate-400 space-y-1 bg-slate-950/50">
            <div className="flex justify-between items-center">
              <span>Backend Status:</span>
              <span className="text-emerald-400 font-semibold">Online (v1.0)</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Frontend Baseline:</span>
              <span className="text-magnavolt-accent font-semibold">v1.3-admin-layout</span>
            </div>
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
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 bg-slate-950">
              <Link to="/admin/dashboard" className="flex items-center space-x-3" onClick={() => setSidebarOpen(false)}>
                <ShieldCheck className="h-6 w-6 text-magnavolt-accent" />
                <span className="text-lg font-black tracking-tight text-white">MAGNAVOLT ADMIN</span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Navigation Menu
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-magnavolt-navy text-white font-semibold border-l-4 border-magnavolt-accent'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-magnavolt-accent' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="p-4 border-t border-slate-800 text-xs text-slate-400 bg-slate-950">
              © 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C
            </div>
          </div>
        </div>
      )}
    </>
  );
}
