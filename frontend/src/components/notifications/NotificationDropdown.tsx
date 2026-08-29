import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { NotificationDto } from '../../types/notification.types';
import { getRelativeTimeAgo } from '../../utils/dateUtils';
import {
  Bell,
  X,
  Wrench,
  Package,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

interface NotificationDropdownProps {
  onClose?: () => void;
}

export function NotificationDropdown({ onClose }: NotificationDropdownProps) {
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

  const handleNotificationClick = (item: NotificationDto) => {
    if (!item.isRead) {
      markAsRead(item.id);
    }
    if (onClose) {
      onClose();
    }
    if (item.navigationUrl) {
      navigate(item.navigationUrl);
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden z-50 font-sans">
      {/* 1. Header Section */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Notifications
          </span>
          {unreadCount > 0 && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange/10 text-brand-orange border border-brand-orange/30">
              {unreadCount}
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllAsRead()}
              className="text-xs text-slate-500 hover:text-brand-orange transition-colors"
            >
              Mark read
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded"
              title="Close notifications"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Body Section / Empty State */}
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
          <Bell className="text-slate-300 w-10 h-10 mb-3" />
          <p className="text-sm font-medium text-slate-900">No new notifications</p>
          <p className="text-xs text-slate-500 mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
          {notifications.map((item) => (
            <div
              key={item.id}
              onClick={() => handleNotificationClick(item)}
              className={`p-3.5 text-left transition-colors cursor-pointer hover:bg-slate-50 flex items-start space-x-3 ${
                !item.isRead ? 'bg-brand-orange-light/50 border-l-2 border-l-brand-orange' : 'bg-white'
              }`}
            >
              <div className="p-2 rounded-lg bg-slate-100 text-slate-700 mt-0.5 shrink-0">
                {item.type === 'NewSparePartsOrder' ? (
                  <Package className="w-4 h-4 text-brand-orange" />
                ) : (
                  <Wrench className="w-4 h-4 text-slate-700" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {item.type === 'NewSparePartsOrder' ? 'Spare Parts' : 'Service Request'}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    {getRelativeTimeAgo(item.createdAt)}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-900 line-clamp-2">{item.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Footer Section (Device Push Settings) */}
      <div className="bg-slate-50 border-t border-slate-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Smartphone className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-semibold text-slate-700">Device Push</span>
        </div>

        {permissionState === 'granted' ? (
          <span className="inline-flex items-center text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" /> Enabled
          </span>
        ) : permissionState === 'denied' ? (
          <span className="text-[10px] font-medium text-slate-400">
            Blocked in browser
          </span>
        ) : permissionState === 'unsupported' ? (
          <span className="text-[10px] font-medium text-slate-400">
            Unsupported
          </span>
        ) : (
          <button
            type="button"
            onClick={enableDeviceNotifications}
            disabled={isSubscribing}
            className="bg-brand-orange hover:opacity-90 text-white text-xs font-bold py-1.5 px-3 rounded-md transition-opacity disabled:opacity-50"
          >
            {isSubscribing ? 'Enabling...' : 'Enable'}
          </button>
        )}
      </div>
    </div>
  );
}
