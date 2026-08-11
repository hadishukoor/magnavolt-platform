import { apiClient } from './apiClient';
import { NotificationSummaryDto } from '../types/notification.types';

export interface PushSubscriptionPayload {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export const notificationService = {
  getNotifications: async (): Promise<NotificationSummaryDto> => {
    const response = await apiClient.get<NotificationSummaryDto>('/api/notifications');
    return response.data;
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get<{ unreadCount: number }>('/api/notifications/unread-count');
    return response.data.unreadCount;
  },

  getVapidPublicKey: async (): Promise<string> => {
    const response = await apiClient.get<{ publicKey: string }>('/api/notifications/vapid-public-key');
    return response.data.publicKey;
  },

  savePushSubscription: async (payload: PushSubscriptionPayload): Promise<boolean> => {
    const response = await apiClient.post<{ success: boolean }>('/api/notifications/push-subscription', payload);
    return response.data.success;
  },

  removePushSubscription: async (endpoint: string): Promise<boolean> => {
    const response = await apiClient.delete<{ success: boolean }>(`/api/notifications/push-subscription?endpoint=${encodeURIComponent(endpoint)}`);
    return response.data.success;
  },

  markAsRead: async (id: number): Promise<boolean> => {
    const response = await apiClient.patch<{ success: boolean }>(`/api/notifications/${id}/read`);
    return response.data.success;
  },

  markAllAsRead: async (): Promise<boolean> => {
    const response = await apiClient.patch<{ success: boolean }>('/api/notifications/read-all');
    return response.data.success;
  },
};
