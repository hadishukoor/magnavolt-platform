import { apiClient } from './apiClient';
import { DashboardSummaryDto, LowStockPartDto, DashboardActivityDto } from '../types/dashboard.types';

export const dashboardService = {
  getSummary: async (): Promise<DashboardSummaryDto> => {
    const response = await apiClient.get<DashboardSummaryDto>('/api/dashboard/summary');
    return response.data;
  },

  getLowStock: async (): Promise<LowStockPartDto[]> => {
    const response = await apiClient.get<LowStockPartDto[]>('/api/dashboard/low-stock');
    return response.data;
  },

  getRecentActivity: async (limit: number = 10): Promise<DashboardActivityDto[]> => {
    const response = await apiClient.get<DashboardActivityDto[]>(`/api/dashboard/recent-activity?limit=${limit}`);
    return response.data;
  },

  getAuditLogs: async (params?: { pageNumber?: number; pageSize?: number; search?: string; entityName?: string }): Promise<{ items: DashboardActivityDto[]; totalCount: number; pageIndex: number; pageSize: number; totalPages: number }> => {
    const response = await apiClient.get('/api/audit-logs', { params });
    return response.data;
  },
};
