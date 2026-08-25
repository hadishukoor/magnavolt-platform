import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { useUiStore } from '../../store/useUiStore';
import { useNotifications } from '../../hooks/useNotifications';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import {
  Menu,
  Search,
  Bell,
  LogOut,
  User as UserIcon,
} from 'lucide-react';

export function AdminTopNav() {
  const { user, logout } = useAuthStore();
  const { addToast } = useToastStore();
  const { toggleSidebar } = useUiStore();
  const navigate = useNavigate();

  const { unreadCount } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    addToast({
      type: 'info',
      title: 'Signed Out',
      description: 'You have signed out of the administrative portal.',
    });
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 h-20 flex items-center justify-between px-4 sm:px-6 shadow-sm">
      {/* Left Menu Toggle & Search Bar */}
      <div className="flex items-center space-x-3 sm:space-x-4 flex-1 max-w-xl">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none transition-colors"
          title="Toggle Navigation Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Quick Search Input */}
        <div className="relative w-full max-w-xs sm:max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search ref code, customer, part..."
            className="w-full pl-9 pr-4 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Right Controls & User Profile Pill */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Functional Admin Notification Center Bell */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none"
            title="Notification Center"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-600 text-white font-black text-[10px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center border-2 border-white animate-pulse">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Unified Notifications Dropdown Panel */}
          {isOpen && <NotificationDropdown onClose={() => setIsOpen(false)} />}
        </div>

        {/* Logged-In User Profile Pill */}
        <div className="flex items-center space-x-3 border-l border-slate-200 pl-3 sm:pl-4">
          <div className="flex items-center space-x-2 bg-slate-100 border border-slate-200 py-1 px-3 rounded-full">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-magnavolt-navy text-white text-xs font-bold shadow-xs">
              <UserIcon className="h-4 w-4" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-slate-900 leading-tight">{user?.username || 'admin'}</p>
              <p className="text-[10px] text-slate-500 leading-tight">{user?.email || 'admin@magnavoltuae.com'}</p>
            </div>
          </div>

          {/* Logout Trigger Button */}
          <button
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Sign Out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
