export interface NotificationDto {
  id: number;
  recipientUserId: number;
  type: string;
  title: string;
  message: string;
  referenceType: string;
  referenceId: number;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
  navigationUrl: string;
}

export interface NotificationSummaryDto {
  items: NotificationDto[];
  unreadCount: number;
}
