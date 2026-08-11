import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoiceService } from '../../../services/invoiceService';
import { UpdateInvoiceStatusDto } from '../../../types/invoice.types';
import { SendEmailRequestDto } from '../../../types/quotation.types';
import { useToastStore } from '../../../store/useToastStore';

export function useInvoices() {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: invoiceService.getAll,
    staleTime: 30000,
  });
}

export function useInvoiceDetail(id: number) {
  return useQuery({
    queryKey: ['invoices', id],
    queryFn: () => invoiceService.getById(id),
    enabled: !isNaN(id) && id > 0,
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
        title: 'Invoice Payment Status Updated',
        description: 'Invoice payment status updated successfully.',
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
