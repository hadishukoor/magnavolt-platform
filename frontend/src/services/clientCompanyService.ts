import { apiClient } from './apiClient';
import { ClientCompanyDto, CreateClientCompanyPayload, UpdateClientCompanyPayload } from '../types/clientCompany.types';

export const clientCompanyService = {
  getAll: async (search?: string): Promise<ClientCompanyDto[]> => {
    const params = search ? { search } : {};
    const response = await apiClient.get<ClientCompanyDto[]>('/api/companies', { params });
    return response.data;
  },

  getById: async (id: number): Promise<ClientCompanyDto> => {
    const response = await apiClient.get<ClientCompanyDto>(`/api/companies/${id}`);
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
