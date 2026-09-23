import { apiClient } from './apiClient';
import {
  CustomerSearchDto,
  CustomerDetailDto,
  CustomerLocationDto,
  QuickCreateCustomerPayload,
  CreateCustomerLocationPayload,
  BulkCustomerImportRow,
  BulkCustomerImportPreviewRow,
  BulkCustomerImportPreviewResult,
  BulkCustomerImportExecuteRequest,
  BulkCustomerImportExecuteResult,
} from '../types/customer.types';

export type {
  CustomerSearchDto,
  CustomerDetailDto,
  CustomerLocationDto,
  QuickCreateCustomerPayload,
  CreateCustomerLocationPayload,
  BulkCustomerImportRow,
  BulkCustomerImportPreviewRow,
  BulkCustomerImportPreviewResult,
  BulkCustomerImportExecuteRequest,
  BulkCustomerImportExecuteResult,
};

// Backward compatibility alias
export type CustomerLookupDto = CustomerSearchDto;

export const customerService = {
  getAll: async (search?: string): Promise<CustomerSearchDto[]> => {
    const params = search ? { search } : {};
    const response = await apiClient.get<CustomerSearchDto[]>('/api/customers', { params });
    return response.data;
  },

  search: async (q: string): Promise<CustomerSearchDto[]> => {
    const response = await apiClient.get<CustomerSearchDto[]>('/api/customers/search', {
      params: { q },
    });
    return response.data;
  },

  getById: async (id: number): Promise<CustomerDetailDto> => {
    const response = await apiClient.get<CustomerDetailDto>(`/api/customers/${id}`);
    return response.data;
  },

  quickCreate: async (payload: QuickCreateCustomerPayload): Promise<CustomerDetailDto> => {
    const response = await apiClient.post<CustomerDetailDto>('/api/customers', payload);
    return response.data;
  },

  getLocations: async (customerId: number): Promise<CustomerLocationDto[]> => {
    const response = await apiClient.get<CustomerLocationDto[]>(`/api/customers/${customerId}/locations`);
    return response.data;
  },

  addLocation: async (
    customerId: number,
    payload: CreateCustomerLocationPayload
  ): Promise<CustomerLocationDto> => {
    const response = await apiClient.post<CustomerLocationDto>(
      `/api/customers/${customerId}/locations`,
      payload
    );
    return response.data;
  },

  previewBulkImport: async (
    payload: BulkCustomerImportExecuteRequest
  ): Promise<BulkCustomerImportPreviewResult> => {
    const response = await apiClient.post<BulkCustomerImportPreviewResult>(
      '/api/customers/bulk-import/preview',
      payload
    );
    return response.data;
  },

  executeBulkImport: async (
    payload: BulkCustomerImportExecuteRequest
  ): Promise<BulkCustomerImportExecuteResult> => {
    const response = await apiClient.post<BulkCustomerImportExecuteResult>(
      '/api/customers/bulk-import/execute',
      payload
    );
    return response.data;
  },

  downloadTemplateCsv: async (): Promise<Blob> => {
    const response = await apiClient.get('/api/customers/bulk-import/template', {
      responseType: 'blob',
    });
    return response.data;
  },
};

