import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '../components/layout/AdminSidebar';
import { AdminTopNav } from '../components/layout/AdminTopNav';
import { AdminFooter } from '../components/layout/AdminFooter';

export function AdminLayout() {
  return (
    <div className="h-screen w-full flex overflow-hidden bg-slate-50 font-sans text-slate-900">
      {/* Fixed Left Desktop Sidebar & Mobile Off-Canvas Drawer */}
      <AdminSidebar />

      {/* Main Area with Fixed TopNav & Independent Content Scroll */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Navigation Bar (Fixed at top) */}
        <AdminTopNav />

        {/* Independently Scrollable Main Content & Footer */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <Outlet />
          <AdminFooter />
        </main>
      </div>
    </div>
  );
}
