import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';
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
  LogOut,
  Menu,
  Bell,
  Code,
} from 'lucide-react';

import { useToastStore } from '../store/useToastStore';

export function AdminLayout() {
  const { user, logout } = useAuthStore();
  const { addToast } = useToastStore();
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    addToast({
      type: 'info',
      title: 'Signed Out',
      description: 'You have been signed out successfully.',
    });
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Service Requests', path: '/admin/servicerequests', icon: Wrench },
    { label: 'Quotations', path: '/admin/quotations', icon: FileText },
    { label: 'Invoices', path: '/admin/invoices', icon: Receipt },
    { label: 'Spare Parts Catalog', path: '/admin/parts', icon: Package },
    { label: 'Staff Directory', path: '/admin/staff', icon: Users },
    { label: 'Customers', path: '/admin/customers', icon: UserCheck },
    { label: 'Companies', path: '/admin/companies', icon: Building },
    { label: 'Equipment Fleet', path: '/admin/equipment', icon: Cog },
    { label: 'Audit Activity Logs', path: '/admin/auditlogs', icon: History },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-magnavolt-navy text-white h-16 flex items-center justify-between px-4 border-b border-slate-700 shadow-md">
        <div className="flex items-center space-x-3">
          <button onClick={toggleSidebar} className="p-2 rounded-md hover:bg-slate-700 focus:outline-none">
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/admin/dashboard" className="flex items-center space-x-2">
            <span className="text-xl font-extrabold tracking-tight text-white">MAGNAVOLT</span>
            <span className="text-xs bg-magnavolt-accent text-white px-2 py-0.5 rounded font-semibold uppercase">
              Admin
            </span>
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <Link
            to="/dev/components"
            className="flex items-center space-x-1 text-xs text-amber-300 hover:text-amber-200 border border-amber-400/40 px-2.5 py-1 rounded"
          >
            <Code className="h-3.5 w-3.5" />
            <span>Dev Playground</span>
          </Link>
          <button className="p-2 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white">
            <Bell className="h-5 w-5" />
          </button>
          <div className="flex items-center space-x-2 border-l border-slate-700 pl-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold">{user?.username || 'admin'}</p>
              <p className="text-[10px] text-slate-400">{user?.email || 'admin@magnavolt.ae'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-300 hover:text-red-400 hover:bg-slate-700 rounded-md transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Sidebar Drawer */}
        {sidebarOpen && (
          <aside className="w-64 bg-slate-900 text-slate-200 flex-shrink-0 border-r border-slate-800 p-4 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Management Portal
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-magnavolt-accent text-white font-semibold shadow-sm'
                      : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </aside>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t py-3 px-6 text-center text-xs text-slate-500 flex justify-between items-center">
        <span>© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)</span>
        <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
          API: v1.0-backend-complete
        </span>
      </footer>
    </div>
  );
}
