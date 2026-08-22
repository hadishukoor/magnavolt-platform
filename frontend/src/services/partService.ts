import { apiClient } from './apiClient';
import {
  PartDto,
  CreatePartDto,
  UpdatePartDto,
  UpdateStockQuantityDto,
  BulkCreatePartsDto,
  BulkImportResultDto,
  BulkSyncPartsDto,
  BulkSyncResultDto,
  StockMovementDto,
} from '../types/part.types';

export const partService = {
  getAll: async (): Promise<PartDto[]> => {
    const response = await apiClient.get<PartDto[]>('/api/parts');
    return response.data;
  },

  getById: async (id: number): Promise<PartDto> => {
    const response = await apiClient.get<PartDto>(`/api/parts/${id}`);
    return response.data;
  },

  create: async (data: CreatePartDto): Promise<PartDto> => {
    const response = await apiClient.post<PartDto>('/api/parts', data);
    return response.data;
  },

  update: async (id: number, data: UpdatePartDto): Promise<PartDto> => {
    const response = await apiClient.put<PartDto>(`/api/parts/${id}`, data);
    return response.data;
  },

  updateStock: async (id: number, data: UpdateStockQuantityDto): Promise<PartDto> => {
    const response = await apiClient.patch<PartDto>(`/api/parts/${id}/stock`, data);
    return response.data;
  },

  bulkImport: async (data: BulkCreatePartsDto): Promise<BulkImportResultDto> => {
    const response = await apiClient.post<BulkImportResultDto>('/api/parts/bulk-import', data);
    return response.data;
  },

  bulkSync: async (data: BulkSyncPartsDto): Promise<BulkSyncResultDto> => {
    const response = await apiClient.post<BulkSyncResultDto>('/api/parts/bulk-sync', data);
    return response.data;
  },

  getStockMovements: async (id: number): Promise<StockMovementDto[]> => {
    const response = await apiClient.get<StockMovementDto[]>(`/api/parts/${id}/movements`);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/parts/${id}`);
  },
};
