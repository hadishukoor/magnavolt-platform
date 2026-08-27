import { apiClient } from './apiClient';
import {
  ServiceRequestDto,
  CreateServiceRequestDto,
  UpdateServiceRequestDto,
  UpdateServiceRequestStatusDto,
  UpdateServiceRequestLocationDto,
  AdminOverrideRequestDto,
  AssignStaffDto,
  RecordDiagnosisDto,
  CompleteServiceRequestDto,
  CompleteAndInvoiceServiceRequestDto,
  CompleteAsQuickFixDto,
  ServiceRequestCompletionResultDto,
  ServiceRequestActivityDto,
  ServiceRequestPartDto,
  AddServiceRequestPartDto,
  UpdateServiceRequestPartDto,
} from '../types/serviceRequest.types';
import { QuickFixResultDto } from '../types/quickfix.types';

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

  update: async (id: number, data: UpdateServiceRequestDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.put<ServiceRequestDto>(`/api/servicerequests/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/servicerequests/${id}`);
  },

  updateStatus: async (id: number, data: UpdateServiceRequestStatusDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.patch<ServiceRequestDto>(`/api/servicerequests/${id}/status`, data);
    return response.data;
  },

  updateLocation: async (id: number, data: UpdateServiceRequestLocationDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.patch<ServiceRequestDto>(`/api/servicerequests/${id}/location`, data);
    return response.data;
  },

  adminOverride: async (id: number, data: AdminOverrideRequestDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>(`/api/servicerequests/${id}/admin-override`, data);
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

  completeAndInvoice: async (id: number, data: CompleteAndInvoiceServiceRequestDto): Promise<ServiceRequestCompletionResultDto> => {
    const response = await apiClient.post<ServiceRequestCompletionResultDto>(`/api/servicerequests/${id}/complete-and-invoice`, data);
    return response.data;
  },

  completeAsQuickFix: async (id: number, data: CompleteAsQuickFixDto): Promise<QuickFixResultDto> => {
    const response = await apiClient.post<QuickFixResultDto>(`/api/servicerequests/${id}/complete-as-quickfix`, data);
    return response.data;
  },

  complete: async (id: number, data: CompleteServiceRequestDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>(`/api/servicerequests/${id}/complete`, data);
    return response.data;
  },

  startWork: async (id: number): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>(`/api/servicerequests/${id}/start-work`);
    return response.data;
  },

  finishWork: async (id: number, data?: CompleteServiceRequestDto): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>(`/api/servicerequests/${id}/finish-work`, data);
    return response.data;
  },

  saveAsCustomer: async (id: number): Promise<ServiceRequestDto> => {
    const response = await apiClient.post<ServiceRequestDto>(`/api/servicerequests/${id}/save-as-customer`);
    return response.data;
  },

  getActivities: async (id: number): Promise<ServiceRequestActivityDto[]> => {
    const response = await apiClient.get<ServiceRequestActivityDto[]>(`/api/servicerequests/${id}/activity`);
    return response.data;
  },

  getParts: async (id: number): Promise<ServiceRequestPartDto[]> => {
    const response = await apiClient.get<ServiceRequestPartDto[]>(`/api/servicerequests/${id}/parts`);
    return response.data;
  },

  addPart: async (id: number, data: AddServiceRequestPartDto): Promise<ServiceRequestPartDto> => {
    const response = await apiClient.post<ServiceRequestPartDto>(`/api/servicerequests/${id}/parts`, data);
    return response.data;
  },

  updatePart: async (id: number, partItemId: number, data: UpdateServiceRequestPartDto): Promise<ServiceRequestPartDto> => {
    const response = await apiClient.put<ServiceRequestPartDto>(`/api/servicerequests/${id}/parts/${partItemId}`, data);
    return response.data;
  },

  removePart: async (id: number, partItemId: number): Promise<void> => {
    await apiClient.delete(`/api/servicerequests/${id}/parts/${partItemId}`);
  },
};
