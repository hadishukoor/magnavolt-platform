import { Outlet } from 'react-router-dom';
import { TechnicianTopNav } from '../components/layout/TechnicianTopNav';
import { TechnicianSidebar } from '../components/layout/TechnicianSidebar';
import { TechnicianBottomNav } from '../components/layout/TechnicianBottomNav';

export function TechnicianLayout() {
  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Fixed Top Bar */}
      <TechnicianTopNav />

      {/* Body Area with Sidebar + Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop / Tablet Sidebar */}
        <TechnicianSidebar />

        {/* Scrollable Main Field Workspace */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-6 pb-24 md:pb-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation */}
      <TechnicianBottomNav />
    </div>
  );
}

