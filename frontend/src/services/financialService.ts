import { apiClient } from './apiClient';
import {
  FinancialSummary,
  CustomerFinancialAccount,
  CustomerSoa,
  OutstandingInvoiceReportItem,
  PaymentHistoryReportItem,
  WorkHistoryReportItem,
} from '../types/financial.types';

export const financialService = {
  getOverview: async (from?: string, to?: string): Promise<FinancialSummary> => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await apiClient.get<FinancialSummary>(`/api/financial/overview?${params.toString()}`);
    return response.data;
  },

  getAccounts: async (
    search?: string,
    overdueOnly: boolean = false,
    balanceOnly: boolean = false
  ): Promise<CustomerFinancialAccount[]> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (overdueOnly) params.append('overdueOnly', 'true');
    if (balanceOnly) params.append('balanceOnly', 'true');
    const response = await apiClient.get<CustomerFinancialAccount[]>(`/api/financial/accounts?${params.toString()}`);
    return response.data;
  },

  getAccountById: async (id: number, type: 'Company' | 'Customer' = 'Company'): Promise<CustomerFinancialAccount> => {
    const response = await apiClient.get<CustomerFinancialAccount>(`/api/financial/accounts/${id}?type=${type}`);
    return response.data;
  },

  getCustomerSoa: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company',
    from?: string,
    to?: string
  ): Promise<CustomerSoa> => {
    const params = new URLSearchParams({ type });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await apiClient.get<CustomerSoa>(`/api/financial/accounts/${id}/soa?${params.toString()}`);
    return response.data;
  },

  downloadCustomerSoaPdf: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company',
    from?: string,
    to?: string
  ): Promise<Blob> => {
    const params = new URLSearchParams({ type });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await apiClient.get(`/api/financial/accounts/${id}/soa/pdf?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  getOutstandingInvoices: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company'
  ): Promise<OutstandingInvoiceReportItem[]> => {
    const response = await apiClient.get<OutstandingInvoiceReportItem[]>(
      `/api/financial/accounts/${id}/outstanding?type=${type}`
    );
    return response.data;
  },

  downloadOutstandingInvoicesPdf: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company'
  ): Promise<Blob> => {
    const response = await apiClient.get(`/api/financial/accounts/${id}/outstanding/pdf?type=${type}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  getPaymentHistory: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company',
    from?: string,
    to?: string
  ): Promise<PaymentHistoryReportItem[]> => {
    const params = new URLSearchParams({ type });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await apiClient.get<PaymentHistoryReportItem[]>(
      `/api/financial/accounts/${id}/payments?${params.toString()}`
    );
    return response.data;
  },

  downloadPaymentHistoryPdf: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company',
    from?: string,
    to?: string
  ): Promise<Blob> => {
    const params = new URLSearchParams({ type });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await apiClient.get(`/api/financial/accounts/${id}/payments/pdf?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  getWorkHistory: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company',
    from?: string,
    to?: string
  ): Promise<WorkHistoryReportItem[]> => {
    const params = new URLSearchParams({ type });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await apiClient.get<WorkHistoryReportItem[]>(
      `/api/financial/accounts/${id}/work-history?${params.toString()}`
    );
    return response.data;
  },

  downloadWorkHistoryPdf: async (
    id: number,
    type: 'Company' | 'Customer' = 'Company',
    from?: string,
    to?: string
  ): Promise<Blob> => {
    const params = new URLSearchParams({ type });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await apiClient.get(`/api/financial/accounts/${id}/work-history/pdf?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
