import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quotationService } from '../../../services/quotationService';
import {
  CreateQuotationDto,
  UpdateQuotationStatusDto,
  SendEmailRequestDto,
  CreateInvoiceFromQuotationDto,
} from '../../../types/quotation.types';
import { useToastStore } from '../../../store/useToastStore';

export function useQuotations(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['quotations'],
    queryFn: quotationService.getAll,
    staleTime: 30000,
    enabled: options?.enabled ?? true,
  });
}

export function useEligibleServiceRequestsForQuotation() {
  return useQuery({
    queryKey: ['serviceRequests', 'eligible-for-quotation'],
    queryFn: quotationService.getEligibleServiceRequests,
    staleTime: 10000,
  });
}

export function useQuotationDetail(id: number) {
  return useQuery({
    queryKey: ['quotations', id],
    queryFn: () => quotationService.getById(id),
    enabled: !isNaN(id) && id > 0,
  });
}

export function useCreateQuotation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: CreateQuotationDto) => quotationService.create(data),
    onSuccess: (newQuotation) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequest'] });
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Quotation Created',
        description: `Quotation ${newQuotation.quotationNumber} created successfully!`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to create quotation.';
      addToast({
        type: 'error',
        title: 'Quotation Creation Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateQuotationStatus() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateQuotationStatusDto }) =>
      quotationService.updateStatus(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['quotations', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequest'] });
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Quotation Status Updated',
        description: 'Quotation status updated successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update quotation status.';
      addToast({
        type: 'error',
        title: 'Status Update Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateQuotation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CreateQuotationDto }) => quotationService.update(id, data),
    onSuccess: (updatedQuotation) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['quotations', updatedQuotation.id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequest'] });
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Quotation Updated',
        description: `Proposal #${updatedQuotation.quotationNumber} updated successfully.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update quotation.';
      addToast({
        type: 'error',
        title: 'Update Failed',
        description: msg,
      });
    },
  });
}

export function useReviseQuotation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CreateQuotationDto }) => quotationService.revise(id, data),
    onSuccess: (revisedQuotation) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequest'] });
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Quotation Revision Created',
        description: `Revision ${revisedQuotation.revisionNumber} issued successfully (${revisedQuotation.quotationNumber}).`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to revise quotation.';
      addToast({
        type: 'error',
        title: 'Revision Failed',
        description: msg,
      });
    },
  });
}

export function useSendQuotationEmail() {
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data?: SendEmailRequestDto }) => quotationService.sendEmail(id, data),
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Email Sent Successfully',
        description: 'Quotation PDF has been emailed to the customer.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to send quotation email.';
      addToast({
        type: 'error',
        title: 'Email Delivery Failed',
        description: msg,
      });
    },
  });
}

export function useGenerateInvoice() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: CreateInvoiceFromQuotationDto) => quotationService.generateInvoice(data),
    onSuccess: (newInvoice) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Invoice Generated',
        description: `Immutable invoice ${newInvoice.invoiceNumber || ''} issued successfully!`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to generate invoice from quotation.';
      addToast({
        type: 'error',
        title: 'Invoice Generation Failed',
        description: msg,
      });
    },
  });
}

export function useCreateCommercialQuotation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: any) => quotationService.createCommercial(data),
    onSuccess: (newQuotation) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Commercial Quotation Created',
        description: `Custom commercial proposal ${newQuotation.quotationNumber} created successfully!`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to create commercial quotation.';
      addToast({
        type: 'error',
        title: 'Quotation Creation Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateCommercialQuotation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      quotationService.updateCommercialFull(id, data),
    onSuccess: (updatedQuotation, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['quotations', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Commercial Quotation Updated',
        description: `Commercial quotation ${updatedQuotation.quotationNumber} updated successfully.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update commercial quotation.';
      addToast({
        type: 'error',
        title: 'Update Failed',
        description: msg,
      });
    },
  });
}
