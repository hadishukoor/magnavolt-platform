import { apiClient } from './apiClient';
import { EquipmentDto, CreateEquipmentPayload, UpdateEquipmentPayload } from '../types/equipment.types';

export const equipmentService = {
  getAll: async (search?: string, companyId?: number): Promise<EquipmentDto[]> => {
    const params: Record<string, string | number> = {};
    if (search) params.search = search;
    if (companyId) params.companyId = companyId;
    const response = await apiClient.get<EquipmentDto[]>('/api/equipment', { params });
    return response.data;
  },

  getById: async (id: number): Promise<EquipmentDto> => {
    const response = await apiClient.get<EquipmentDto>(`/api/equipment/${id}`);
    return response.data;
  },

  create: async (payload: CreateEquipmentPayload): Promise<EquipmentDto> => {
    const response = await apiClient.post<EquipmentDto>('/api/equipment', payload);
    return response.data;
  },

  update: async (id: number, payload: UpdateEquipmentPayload): Promise<EquipmentDto> => {
    const response = await apiClient.put<EquipmentDto>(`/api/equipment/${id}`, payload);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/equipment/${id}`);
  },
};
