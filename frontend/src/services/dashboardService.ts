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
};
