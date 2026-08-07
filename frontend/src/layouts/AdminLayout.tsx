import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '../components/layout/AdminSidebar';
import { AdminTopNav } from '../components/layout/AdminTopNav';
import { AdminFooter } from '../components/layout/AdminFooter';

export function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <div className="flex-1 flex overflow-hidden">
        {/* Left Responsive Sidebar */}
        <AdminSidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Header Navigation */}
          <AdminTopNav />

          {/* Dynamic Page Outlet Container */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
            <Outlet />
          </main>

          {/* Footer */}
          <AdminFooter />
        </div>
      </div>
    </div>
  );
}
