import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { useUiStore } from '../../store/useUiStore';
import { useNotifications } from '../../hooks/useNotifications';
import { NotificationDto } from '../../types/notification.types';
import {
  Menu,
  Search,
  Bell,
  LogOut,
  User as UserIcon,
  Wrench,
  Package,
  CheckCheck,
  ChevronRight,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

function parseUtcDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  let normalized = dateStr.trim();
  if (!normalized.endsWith('Z') && !/[+-]\d{2}:\d{2}$/.test(normalized)) {
    normalized += 'Z';
  }
  return new Date(normalized);
}

function getTimeAgo(dateStr: string): string {
  try {
    const date = parseUtcDate(dateStr);
    const now = new Date();
    const diffSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
    if (diffSeconds < 60) return 'Just now';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  } catch {
    return 'recently';
  }
}

export function AdminTopNav() {
  const { user, logout } = useAuthStore();
  const { addToast } = useToastStore();
  const { toggleSidebar } = useUiStore();
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    permissionState,
    isSubscribing,
    enableDeviceNotifications,
  } = useNotifications();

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

  const handleLogout = () => {
    logout();
    addToast({
      type: 'info',
      title: 'Signed Out',
      description: 'You have signed out of the administrative portal.',
    });
    navigate('/login');
  };

  const handleNotificationClick = (item: NotificationDto) => {
    markAsRead(item.id);
    setIsOpen(false);
    navigate(item.navigationUrl);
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
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-600 text-white font-black text-[10px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center border-2 border-white animate-pulse">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xs shadow-xl z-50 overflow-hidden font-sans">
              <div className="p-3 bg-[#0B1528] text-white flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-[#E09C47]" />
                  <span className="text-xs font-black uppercase tracking-wider">Admin Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-rose-500 text-white font-extrabold text-[10px] px-1.5 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllAsRead()}
                    className="text-[10px] font-bold text-slate-300 hover:text-amber-400 uppercase tracking-wider flex items-center transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5 mr-1" /> Mark All Read
                  </button>
                )}
              </div>

              {/* Notification Items List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleNotificationClick(item)}
                      className={`p-3 text-left transition-colors cursor-pointer hover:bg-slate-50 flex items-start space-x-3 ${
                        !item.isRead ? 'bg-amber-50/40 border-l-2 border-l-amber-500' : ''
                      }`}
                    >
                      <div className="p-2 rounded-xs bg-slate-100 text-slate-700 mt-0.5 shrink-0">
                        {item.type === 'NewSparePartsOrder' ? (
                          <Package className="w-4 h-4 text-amber-700" />
                        ) : (
                          <Wrench className="w-4 h-4 text-magnavolt-navy" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                            {item.type === 'NewSparePartsOrder' ? 'NEW SPARE PARTS ORDER' : 'NEW SERVICE REQUEST'}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {getTimeAgo(item.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 truncate">{item.message}</p>
                        <span className="text-[10px] font-bold text-amber-800 hover:underline inline-flex items-center mt-1">
                          Tap to view details <ChevronRight className="w-3 h-3 ml-0.5" />
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs text-slate-400 italic">
                    No administrative notifications received yet.
                  </div>
                )}
              </div>

              {/* Device Web Push Control Panel */}
              <div className="p-2.5 bg-slate-900 text-white flex items-center justify-between border-t border-slate-800 text-xs">
                <div className="flex items-center space-x-2">
                  <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-bold text-[11px] uppercase tracking-wider text-slate-300">Device Push</span>
                </div>
                {permissionState === 'granted' ? (
                  <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-xs border border-emerald-800/60 flex items-center">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> ENABLED
                  </span>
                ) : permissionState === 'denied' ? (
                  <span className="text-[10px] font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded-xs border border-rose-800/60">
                    BLOCKED IN BROWSER
                  </span>
                ) : permissionState === 'unsupported' ? (
                  <span className="text-[10px] font-bold text-slate-400">UNSUPPORTED</span>
                ) : (
                  <button
                    onClick={enableDeviceNotifications}
                    disabled={isSubscribing}
                    className="text-[10px] font-extrabold text-slate-900 bg-amber-400 hover:bg-amber-300 px-2.5 py-1 rounded-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                  >
                    {isSubscribing ? 'ENABLING...' : 'ENABLE NOTIFICATIONS'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Logged-In User Profile Pill */}
        <div className="flex items-center space-x-3 border-l border-slate-200 pl-3 sm:pl-4">
          <div className="flex items-center space-x-2 bg-slate-100 border border-slate-200 py-1 px-3 rounded-full">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-magnavolt-navy text-white text-xs font-bold shadow-xs">
              <UserIcon className="h-4 w-4" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-slate-900 leading-tight">{user?.username || 'admin'}</p>
              <p className="text-[10px] text-slate-500 leading-tight">{user?.email || 'admin@magnavolt.ae'}</p>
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
