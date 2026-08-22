import { apiClient } from './apiClient';
import { StaffMemberDto, CreateStaffMemberDto, UpdateStaffMemberDto } from '../types/staff.types';

export const staffService = {
  getAll: async (includeInactive: boolean = true): Promise<StaffMemberDto[]> => {
    const response = await apiClient.get<StaffMemberDto[]>(`/api/staff?includeInactive=${includeInactive}`);
    return response.data;
  },

  getById: async (id: number): Promise<StaffMemberDto> => {
    const response = await apiClient.get<StaffMemberDto>(`/api/staff/${id}`);
    return response.data;
  },

  create: async (data: CreateStaffMemberDto): Promise<StaffMemberDto> => {
    const response = await apiClient.post<StaffMemberDto>('/api/staff', data);
    return response.data;
  },

  update: async (id: number, data: UpdateStaffMemberDto): Promise<StaffMemberDto> => {
    const response = await apiClient.put<StaffMemberDto>(`/api/staff/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/staff/${id}`);
  },

  revokeSessions: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>(`/api/staff/${id}/revoke-sessions`);
    return response.data;
  },
};
