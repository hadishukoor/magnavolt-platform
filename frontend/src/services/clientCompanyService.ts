import { apiClient } from './apiClient';
import {
  ClientCompanyDto,
  CreateClientCompanyPayload,
  UpdateClientCompanyPayload,
  CorporateAccountProfileDto,
} from '../types/clientCompany.types';

export const clientCompanyService = {
  getAll: async (search?: string, filter?: 'active' | 'archived' | 'all'): Promise<ClientCompanyDto[]> => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (filter) params.filter = filter;
    const response = await apiClient.get<ClientCompanyDto[]>('/api/companies', { params });
    return response.data;
  },

  getById: async (id: number): Promise<ClientCompanyDto> => {
    const response = await apiClient.get<ClientCompanyDto>(`/api/companies/${id}`);
    return response.data;
  },

  getProfile: async (id: number): Promise<CorporateAccountProfileDto> => {
    const response = await apiClient.get<CorporateAccountProfileDto>(`/api/companies/${id}/profile`);
    return response.data;
  },

  create: async (payload: CreateClientCompanyPayload): Promise<ClientCompanyDto> => {
    const response = await apiClient.post<ClientCompanyDto>('/api/companies', payload);
    return response.data;
  },

  update: async (id: number, payload: UpdateClientCompanyPayload): Promise<ClientCompanyDto> => {
    const response = await apiClient.put<ClientCompanyDto>(`/api/companies/${id}`, payload);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/companies/${id}`);
  },
};
