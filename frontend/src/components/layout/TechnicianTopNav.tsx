import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { MagnavoltLogo } from '../common/MagnavoltLogo';
import { useNotifications } from '../../hooks/useNotifications';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import {
  Bell,
  LogOut,
  ChevronDown,
} from 'lucide-react';

export function TechnicianTopNav() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const { unreadCount } = useNotifications();

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setDrawerOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-[#0F172A] border-b border-slate-800 text-white flex items-center justify-between px-3.5 sm:px-6 z-30 flex-shrink-0 shadow-md">
      {/* Left: Official Reverse/Light MAGNAVOLT Brand Logo & Field Operations Tag */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        <Link to="/tech/jobs" className="flex items-center focus:outline-none" title="MAGNAVOLT Field Operations">
          <MagnavoltLogo variant="reverse" height={36} className="h-8 sm:h-9 w-auto shrink-0" />
        </Link>
        <div className="hidden sm:flex items-center space-x-1.5 pl-3 border-l border-slate-700">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-[#E09C47]/15 text-[#E09C47] border border-[#E09C47]/30 tracking-wide">
            FIELD OPERATIONS
          </span>
        </div>
      </div>

      {/* Right: Notifications, User Profile grouped tightly */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Real-time Notifications Bell */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-[#0F172A] animate-pulse">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Unified Notifications Dropdown Panel */}
          {drawerOpen && <NotificationDropdown onClose={() => setDrawerOpen(false)} />}
        </div>

        {/* User Profile / Logout Dropdown */}
        <div className="relative" ref={userDropdownRef}>
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-slate-800 transition-colors text-left"
          >
            <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 text-[#E09C47] flex items-center justify-center font-black text-xs shadow-xs">
              {user?.username?.charAt(0)?.toUpperCase() || 'T'}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-white truncate max-w-[120px]">
                {user?.username || 'Technician'}
              </div>
              <div className="text-[10px] text-[#E09C47] uppercase tracking-wider font-extrabold">
                {user?.role || 'Technician'}
              </div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-50 font-sans">
              <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/50">
                <div className="text-xs font-bold text-slate-900">{user?.username}</div>
                <div className="text-[11px] text-slate-500 truncate">{user?.email || 'technician@magnavoltuae.com'}</div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center space-x-2 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
