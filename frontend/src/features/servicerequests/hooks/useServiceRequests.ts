import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceRequestService } from '../../../services/serviceRequestService';
import {
  CreateServiceRequestDto,
  UpdateServiceRequestDto,
  UpdateServiceRequestStatusDto,
  UpdateServiceRequestLocationDto,
  AdminOverrideRequestDto,
  AssignStaffDto,
  RecordDiagnosisDto,
  CompleteServiceRequestDto,
  CompleteAndInvoiceServiceRequestDto,
  ServiceRequestActivityDto,
} from '../../../types/serviceRequest.types';
import { useToastStore } from '../../../store/useToastStore';

export function useServiceRequests() {
  return useQuery({
    queryKey: ['serviceRequests'],
    queryFn: serviceRequestService.getAll,
    staleTime: 30000,
  });
}

export function useServiceRequestDetail(id: number) {
  return useQuery({
    queryKey: ['serviceRequests', id],
    queryFn: () => serviceRequestService.getById(id),
    enabled: !isNaN(id) && id > 0,
  });
}

export function useServiceRequestActivities(id: number) {
  return useQuery<ServiceRequestActivityDto[]>({
    queryKey: ['serviceRequestActivities', id],
    queryFn: () => serviceRequestService.getActivities(id),
    enabled: !isNaN(id) && id > 0,
    staleTime: 10000,
  });
}

export function useAdminOverride() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AdminOverrideRequestDto }) =>
      serviceRequestService.adminOverride(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      addToast({
        type: 'success',
        title: 'Admin Override Applied',
        description: 'Administrative exception recorded and synchronized successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to apply admin override.';
      addToast({
        type: 'error',
        title: 'Override Failed',
        description: msg,
      });
    },
  });
}

export function useCreateServiceRequest() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: CreateServiceRequestDto) => serviceRequestService.create(data),
    onSuccess: (newRequest) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Service Request Created',
        description: `Ticket ${newRequest.referenceCode} created successfully!`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to create service request.';
      addToast({
        type: 'error',
        title: 'Creation Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateServiceRequest() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateServiceRequestDto }) =>
      serviceRequestService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Service Card Updated',
        description: 'Service request details updated and synchronized successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update service request.';
      addToast({
        type: 'error',
        title: 'Update Failed',
        description: msg,
      });
    },
  });
}

export function useDeleteServiceRequest() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => serviceRequestService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Service Card Deleted',
        description: 'Service request ticket has been permanently removed.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to delete service request.';
      addToast({
        type: 'error',
        title: 'Deletion Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateServiceRequestStatus() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateServiceRequestStatusDto }) =>
      serviceRequestService.updateStatus(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Status Updated',
        description: 'Service request status updated successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update service request status.';
      addToast({
        type: 'error',
        title: 'Status Update Failed',
        description: msg,
      });
    },
  });
}

export function useUpdateServiceRequestLocation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateServiceRequestLocationDto }) =>
      serviceRequestService.updateLocation(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      addToast({
        type: 'success',
        title: 'Location Updated',
        description: 'Service request location and map details updated successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update service location.';
      addToast({
        type: 'error',
        title: 'Location Update Failed',
        description: msg,
      });
    },
  });
}

export function useAssignStaff() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AssignStaffDto }) => serviceRequestService.assignStaff(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Technician Assigned',
        description: 'Technician staff assigned to ticket successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to assign staff member.';
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        description: msg,
      });
    },
  });
}

export function useStartWork() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => serviceRequestService.startWork(id),
    onSuccess: (updatedTicket, id) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Field Work Started',
        description: `Work order ${updatedTicket.referenceCode} is now In Progress.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to start field work.';
      addToast({
        type: 'error',
        title: 'Start Work Failed',
        description: msg,
      });
    },
  });
}

export function useFinishWork() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data?: CompleteServiceRequestDto }) =>
      serviceRequestService.finishWork(id, data),
    onSuccess: (updatedTicket, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Field Work Finished',
        description: `Work order ${updatedTicket.referenceCode} completed and closed.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to finish field work.';
      addToast({
        type: 'error',
        title: 'Finish Work Failed',
        description: msg,
      });
    },
  });
}

export function useRecordDiagnosis() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: RecordDiagnosisDto }) =>
      serviceRequestService.recordDiagnosis(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      addToast({
        type: 'success',
        title: 'Diagnosis Recorded',
        description: 'Diagnostic findings saved.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to record diagnosis.';
      addToast({
        type: 'error',
        title: 'Diagnosis Failed',
        description: msg,
      });
    },
  });
}

export function useCompleteAndInvoiceServiceRequest() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CompleteAndInvoiceServiceRequestDto }) =>
      serviceRequestService.completeAndInvoice(id, data),
    onSuccess: (result, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Job Completed & Invoiced!',
        description: `Service Ticket ${result.serviceRequest.referenceCode} and Invoice ${result.invoice.invoiceNumber} created.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || error.response?.data?.error || 'Failed to complete and invoice service request.';
      addToast({
        type: 'error',
        title: 'Completion Failed',
        description: msg,
      });
    },
  });
}

export function useCompleteServiceRequest() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CompleteServiceRequestDto }) =>
      serviceRequestService.complete(id, data),
    onSuccess: (updatedTicket, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', id] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Service Ticket Completed & Closed',
        description: `Ticket ${updatedTicket.referenceCode} closed. Equipment history recorded.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to complete field work.';
      addToast({
        type: 'error',
        title: 'Completion Failed',
        description: msg,
      });
    },
  });
}

export function useSaveAsCustomer() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => serviceRequestService.saveAsCustomer(id),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', updated.id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', updated.id] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      addToast({
        type: 'success',
        title: 'Customer Account Created',
        description: 'Contact saved as formal Customer Account successfully!',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to save contact as customer account.';
      addToast({
        type: 'error',
        title: 'Save Failed',
        description: msg,
      });
    },
  });
}
