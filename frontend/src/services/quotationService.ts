import { apiClient } from './apiClient';
import {
  QuotationDto,
  CreateQuotationDto,
  UpdateQuotationStatusDto,
  SendEmailRequestDto,
  WhatsAppUrlResponseDto,
  CreateInvoiceFromQuotationDto,
} from '../types/quotation.types';
import { ServiceRequestDto } from '../types/serviceRequest.types';

export const quotationService = {
  getAll: async (): Promise<QuotationDto[]> => {
    const response = await apiClient.get<QuotationDto[]>('/api/quotations');
    return response.data;
  },

  getEligibleServiceRequests: async (): Promise<ServiceRequestDto[]> => {
    const response = await apiClient.get<ServiceRequestDto[]>('/api/quotations/eligible-service-requests');
    return response.data;
  },

  getById: async (id: number): Promise<QuotationDto> => {
    const response = await apiClient.get<QuotationDto>(`/api/quotations/${id}`);
    return response.data;
  },

  create: async (data: CreateQuotationDto): Promise<QuotationDto> => {
    const response = await apiClient.post<QuotationDto>('/api/quotations', data);
    return response.data;
  },

  update: async (id: number, data: CreateQuotationDto): Promise<QuotationDto> => {
    const response = await apiClient.put<QuotationDto>(`/api/quotations/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: number, data: UpdateQuotationStatusDto): Promise<QuotationDto> => {
    const response = await apiClient.patch<QuotationDto>(`/api/quotations/${id}/status`, data);
    return response.data;
  },

  revise: async (id: number, data: CreateQuotationDto): Promise<QuotationDto> => {
    const response = await apiClient.post<QuotationDto>(`/api/quotations/${id}/revise`, data);
    return response.data;
  },

  downloadPdf: async (id: number): Promise<Blob> => {
    const response = await apiClient.get(`/api/quotations/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },

  sendEmail: async (id: number, data?: SendEmailRequestDto): Promise<any> => {
    const response = await apiClient.post(`/api/quotations/${id}/send-email`, data || {});
    return response.data;
  },

  getWhatsAppUrl: async (id: number): Promise<WhatsAppUrlResponseDto> => {
    const response = await apiClient.get<WhatsAppUrlResponseDto>(`/api/quotations/${id}/whatsapp-url`);
    return response.data;
  },

  generateInvoice: async (data: CreateInvoiceFromQuotationDto): Promise<any> => {
    const response = await apiClient.post('/api/invoices', data);
    return response.data;
  },

  updateCommercial: async (id: number, data: any): Promise<QuotationDto> => {
    const response = await apiClient.put<QuotationDto>(`/api/quotations/${id}/commercial`, data);
    return response.data;
  },

  createCommercial: async (data: any): Promise<QuotationDto> => {
    const response = await apiClient.post<QuotationDto>('/api/quotations/commercial', data);
    return response.data;
  },

  updateCommercialFull: async (id: number, data: any): Promise<QuotationDto> => {
    const response = await apiClient.put<QuotationDto>(`/api/quotations/${id}/commercial-full`, data);
    return response.data;
  },
};
