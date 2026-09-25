import { apiClient } from './apiClient';
import {
  CustomerSearchDto,
  CustomerDetailDto,
  CustomerLocationDto,
  UpdateCustomerPayload,
  QuickCreateCustomerPayload,
  CreateCustomerLocationPayload,
  CustomerHistoryDto,
  CustomerServiceRequestSummaryDto,
  CustomerQuotationSummaryDto,
  CustomerInvoiceSummaryDto,
  CustomerEquipmentSummaryDto,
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
  UpdateCustomerPayload,
  QuickCreateCustomerPayload,
  CreateCustomerLocationPayload,
  CustomerHistoryDto,
  CustomerServiceRequestSummaryDto,
  CustomerQuotationSummaryDto,
  CustomerInvoiceSummaryDto,
  CustomerEquipmentSummaryDto,
  BulkCustomerImportRow,
  BulkCustomerImportPreviewRow,
  BulkCustomerImportPreviewResult,
  BulkCustomerImportExecuteRequest,
  BulkCustomerImportExecuteResult,
};

// Backward compatibility alias
export type CustomerLookupDto = CustomerSearchDto;

export const customerService = {
  getAll: async (search?: string, filter?: 'active' | 'archived' | 'all'): Promise<CustomerSearchDto[]> => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (filter) params.filter = filter;
    const response = await apiClient.get<CustomerSearchDto[]>('/api/customers', { params });
    return response.data;
  },

  search: async (q: string, filter?: 'active' | 'archived' | 'all'): Promise<CustomerSearchDto[]> => {
    const params: Record<string, string> = { q };
    if (filter) params.filter = filter;
    const response = await apiClient.get<CustomerSearchDto[]>('/api/customers/search', { params });
    return response.data;
  },

  getById: async (id: number): Promise<CustomerDetailDto> => {
    const response = await apiClient.get<CustomerDetailDto>(`/api/customers/${id}`);
    return response.data;
  },

  getHistory: async (id: number): Promise<CustomerHistoryDto> => {
    const response = await apiClient.get<CustomerHistoryDto>(`/api/customers/${id}/history`);
    return response.data;
  },

  quickCreate: async (payload: QuickCreateCustomerPayload): Promise<CustomerDetailDto> => {
    const response = await apiClient.post<CustomerDetailDto>('/api/customers', payload);
    return response.data;
  },

  update: async (id: number, payload: UpdateCustomerPayload): Promise<CustomerDetailDto> => {
    const response = await apiClient.put<CustomerDetailDto>(`/api/customers/${id}`, payload);
    return response.data;
  },

  archive: async (id: number): Promise<void> => {
    await apiClient.post(`/api/customers/${id}/archive`);
  },

  unarchive: async (id: number): Promise<void> => {
    await apiClient.post(`/api/customers/${id}/unarchive`);
  },

  permanentDelete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/customers/${id}/permanent`);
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

