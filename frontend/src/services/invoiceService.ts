import { apiClient } from './apiClient';
import {
  InvoiceDto,
  CreateCommercialInvoiceDto,
  UpdateInvoiceStatusDto,
  UpdateInvoiceCommercialDto,
  UpdateInvoiceItemsDto,
} from '../types/invoice.types';
import { SendEmailRequestDto, WhatsAppUrlResponseDto } from '../types/quotation.types';

export const invoiceService = {
  getAll: async (): Promise<InvoiceDto[]> => {
    const response = await apiClient.get<InvoiceDto[]>('/api/invoices');
    return response.data;
  },

  getById: async (id: number): Promise<InvoiceDto> => {
    const response = await apiClient.get<InvoiceDto>(`/api/invoices/${id}`);
    return response.data;
  },

  createFromQuotation: async (quotationId: number, paymentTerms?: string): Promise<InvoiceDto> => {
    const response = await apiClient.post<InvoiceDto>('/api/invoices', {
      quotationId,
      paymentTerms,
    });
    return response.data;
  },

  createCommercial: async (data: CreateCommercialInvoiceDto): Promise<InvoiceDto> => {
    const response = await apiClient.post<InvoiceDto>('/api/invoices/commercial', data);
    return response.data;
  },

  updateStatus: async (id: number, data: UpdateInvoiceStatusDto): Promise<InvoiceDto> => {
    const response = await apiClient.patch<InvoiceDto>(`/api/invoices/${id}/status`, data);
    return response.data;
  },

  updateCommercial: async (id: number, data: UpdateInvoiceCommercialDto): Promise<InvoiceDto> => {
    const payload = {
      ...data,
      discountAmount: data.discountAmount ?? data.discountAmountAed,
    };
    const response = await apiClient.put<InvoiceDto>(`/api/invoices/${id}/commercial`, payload);
    return response.data;
  },

  updateItems: async (id: number, data: UpdateInvoiceItemsDto): Promise<InvoiceDto> => {
    const response = await apiClient.put<InvoiceDto>(`/api/invoices/${id}/items`, data);
    return response.data;
  },

  finalize: async (id: number): Promise<InvoiceDto> => {
    const response = await apiClient.post<InvoiceDto>(`/api/invoices/${id}/finalize`);
    return response.data;
  },

  downloadPdf: async (id: number): Promise<Blob> => {
    const response = await apiClient.get(`/api/invoices/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },

  sendEmail: async (id: number, data?: SendEmailRequestDto): Promise<any> => {
    const response = await apiClient.post(`/api/invoices/${id}/send-email`, data || {});
    return response.data;
  },

  getWhatsAppUrl: async (id: number): Promise<WhatsAppUrlResponseDto> => {
    const response = await apiClient.get<WhatsAppUrlResponseDto>(`/api/invoices/${id}/whatsapp-url`);
    return response.data;
  },

  updateDetails: async (id: number, data: any): Promise<InvoiceDto> => {
    const response = await apiClient.put<InvoiceDto>(`/api/invoices/${id}/details`, data);
    return response.data;
  },

  recordPayment: async (
    id: number,
    data: {
      amount: number;
      paymentDate?: string;
      paymentMethod?: string;
      paymentReference?: string;
      notes?: string;
    }
  ): Promise<InvoiceDto> => {
    const response = await apiClient.post<InvoiceDto>(`/api/invoices/${id}/payments`, data);
    return response.data;
  },
};
