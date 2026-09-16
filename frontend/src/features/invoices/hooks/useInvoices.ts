import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoiceService } from '../../../services/invoiceService';
import {
  CreateCommercialInvoiceDto,
  UpdateInvoiceStatusDto,
  UpdateInvoiceCommercialDto,
  UpdateInvoiceItemsDto,
} from '../../../types/invoice.types';
import { SendEmailRequestDto } from '../../../types/quotation.types';
import { useToastStore } from '../../../store/useToastStore';

export function useInvoices(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: invoiceService.getAll,
    staleTime: 30000,
    enabled: options?.enabled ?? true,
  });
}

export function useInvoiceDetail(id: number) {
  return useQuery({
    queryKey: ['invoices', id],
    queryFn: () => invoiceService.getById(id),
    enabled: !isNaN(id) && id > 0,
  });
}

export function useCreateInvoiceFromQuotation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ quotationId, paymentTerms }: { quotationId: number; paymentTerms?: string }) =>
      invoiceService.createFromQuotation(quotationId, paymentTerms),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Draft Invoice Created',
        description: 'Invoice drafted from approved quotation successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to convert quotation to invoice.';
      addToast({
        type: 'error',
        title: 'Invoice Conversion Failed',
        description: msg,
      });
    },
  });
}

export function useCreateCommercialInvoice() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: CreateCommercialInvoiceDto) => invoiceService.createCommercial(data),
    onSuccess: (invoice) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Commercial Invoice Created',
        description: `Commercial tax invoice ${invoice.invoiceNumber} created successfully.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to create commercial invoice.';
      addToast({
        type: 'error',
        title: 'Creation Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateInvoiceCommercial() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateInvoiceCommercialDto }) =>
      invoiceService.updateCommercial(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Commercial Terms Updated',
        description: 'Invoice discounts and VAT terms updated successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update commercial terms.';
      addToast({
        type: 'error',
        title: 'Commercial Update Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateInvoiceItems() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateInvoiceItemsDto }) =>
      invoiceService.updateItems(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Invoice Items Updated',
        description: 'Invoice items and spare parts updated successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update invoice items.';
      addToast({
        type: 'error',
        title: 'Items Update Failed',
        description: msg,
      });
    },
  });
}

export function useFinalizeInvoice() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => invoiceService.finalize(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Invoice Finalized (Issued)',
        description: 'Invoice is now sealed and issued for payment.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to finalize invoice.';
      addToast({
        type: 'error',
        title: 'Finalization Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateInvoiceStatusDto }) => invoiceService.updateStatus(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Invoice Status Updated',
        description: 'Invoice status updated successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update invoice status.';
      addToast({
        type: 'error',
        title: 'Status Update Failed',
        description: msg,
      });
    },
  });
}

export function useSendInvoiceEmail() {
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data?: SendEmailRequestDto }) => invoiceService.sendEmail(id, data),
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Invoice Emailed Successfully',
        description: 'Invoice PDF document dispatched to customer.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to email invoice PDF.';
      addToast({
        type: 'error',
        title: 'Email Delivery Failed',
        description: msg,
      });
    },
  });
}

export function useRecordInvoicePayment() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { amount: number; paymentDate?: string; paymentMethod?: string; paymentReference?: string; notes?: string } }) =>
      invoiceService.recordPayment(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Payment Recorded Successfully',
        description: 'Payment recorded and balance updated.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to record invoice payment.';
      addToast({
        type: 'error',
        title: 'Payment Recording Failed',
        description: msg,
      });
    },
  });
}
