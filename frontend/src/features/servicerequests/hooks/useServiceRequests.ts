import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceRequestService } from '../../../services/serviceRequestService';
import {
  CreateServiceRequestDto,
  UpdateServiceRequestStatusDto,
  AssignStaffDto,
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

export function useUpdateServiceRequestStatus() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateServiceRequestStatusDto }) =>
      serviceRequestService.updateStatus(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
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

export function useAssignStaff() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AssignStaffDto }) => serviceRequestService.assignStaff(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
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

export function useRecordDiagnosis() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: import('../../../types/serviceRequest.types').RecordDiagnosisDto }) =>
      serviceRequestService.recordDiagnosis(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      addToast({
        type: 'success',
        title: 'Diagnosis Recorded',
        description: 'Diagnostic findings saved and status updated to InDiagnosis.',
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

export function useCompleteServiceRequest() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { completionNotes: string } }) =>
      serviceRequestService.complete(id, data),
    onSuccess: (updatedTicket, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests', id] });
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Service Ticket Completed & Closed',
        description: `Ticket ${updatedTicket.referenceCode} closed. Equipment history recorded.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to complete service request.';
      addToast({
        type: 'error',
        title: 'Completion Failed',
        description: msg,
      });
    },
  });
}
