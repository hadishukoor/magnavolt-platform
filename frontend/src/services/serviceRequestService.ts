import { apiClient } from './apiClient';
import {
  ServiceRequestDto,
  CreateServiceRequestDto,
  UpdateServiceRequestStatusDto,
  AssignStaffDto,
  RecordDiagnosisDto,
} from '../types/serviceRequest.types';

export const serviceRequestService = {
  getAll: async (): Promise<ServiceRequestDto[]> => {
    const response = await apiClient.get<ServiceRequestDto[]>('/api/servicerequests');
    return response.data;
  },

  getById: async (id: number): Promise<ServiceRequestDto> => {
    const response = await apiClient.get<ServiceRequestDto>(`/api/servicerequests/${id}`);
    return response.data;
  },

  create: async (data: CreateServiceRequestDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>('/api/servicerequests', data);
    return response.data;
  },

  updateStatus: async (id: number, data: UpdateServiceRequestStatusDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.patch<ServiceRequestDto>(`/api/servicerequests/${id}/status`, data);
    return response.data;
  },

  assignStaff: async (id: number, data: AssignStaffDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.patch<ServiceRequestDto>(`/api/servicerequests/${id}/assign-staff`, data);
    return response.data;
  },

  recordDiagnosis: async (id: number, data: RecordDiagnosisDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>(`/api/servicerequests/${id}/diagnosis`, data);
    return response.data;
  },

  complete: async (id: number, data: { completionNotes: string }): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>(`/api/servicerequests/${id}/complete`, data);
    return response.data;
  },
};
