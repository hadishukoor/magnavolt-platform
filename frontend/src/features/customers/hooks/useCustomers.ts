import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  customerService,
  CustomerSearchDto,
  CustomerDetailDto,
  CustomerLocationDto,
  CustomerHistoryDto,
  UpdateCustomerPayload,
  QuickCreateCustomerPayload,
  CreateCustomerLocationPayload,
} from '../../../services/customerService';
import { useToastStore } from '../../../store/useToastStore';

export function useCustomers(search?: string, filter?: 'active' | 'archived' | 'all') {
  return useQuery<CustomerSearchDto[]>({
    queryKey: ['customers', search, filter],
    queryFn: () => customerService.getAll(search, filter),
    staleTime: 30000,
  });
}

export function useCustomerSearch(
  query: string,
  filterOrEnabled?: 'active' | 'archived' | 'all' | boolean,
  enabledParam?: boolean
) {
  const filter = typeof filterOrEnabled === 'string' ? filterOrEnabled : undefined;
  const enabled = typeof filterOrEnabled === 'boolean' ? filterOrEnabled : (enabledParam ?? true);

  return useQuery<CustomerSearchDto[]>({
    queryKey: ['customers', 'search', query, filter],
    queryFn: () => customerService.search(query, filter),
    enabled: enabled && query.trim().length > 0,
    staleTime: 15000,
  });
}

export function useCustomerDetail(id: number, enabled: boolean = true) {
  return useQuery<CustomerDetailDto>({
    queryKey: ['customer', id],
    queryFn: () => customerService.getById(id),
    enabled: enabled && id > 0,
    staleTime: 30000,
  });
}

export function useCustomerHistory(id: number, enabled: boolean = true) {
  return useQuery<CustomerHistoryDto>({
    queryKey: ['customer-history', id],
    queryFn: () => customerService.getHistory(id),
    enabled: enabled && id > 0,
    staleTime: 30000,
  });
}

export function useCustomerLocations(customerId: number, enabled: boolean = true) {
  return useQuery<CustomerLocationDto[]>({
    queryKey: ['customer-locations', customerId],
    queryFn: () => customerService.getLocations(customerId),
    enabled: enabled && customerId > 0,
    staleTime: 30000,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (payload: QuickCreateCustomerPayload) => customerService.quickCreate(payload),
    onSuccess: (newCustomer) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.setQueryData(['customer', newCustomer.id], newCustomer);
      addToast({
        type: 'success',
        title: 'Client Created',
        description: `Successfully registered ${newCustomer.companyName || newCustomer.fullName}.`,
      });
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Registration Failed',
        description: err.response?.data?.message || 'Failed to create client account.',
      });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateCustomerPayload }) =>
      customerService.update(id, payload),
    onSuccess: (updatedCustomer) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', updatedCustomer.id] });
      queryClient.invalidateQueries({ queryKey: ['customer-history', updatedCustomer.id] });
      addToast({
        type: 'success',
        title: 'Customer Updated',
        description: `Successfully updated ${updatedCustomer.companyName || updatedCustomer.fullName}.`,
      });
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Update Failed',
        description: err.response?.data?.message || 'Failed to update customer details.',
      });
    },
  });
}

export function useArchiveCustomer() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => customerService.archive(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      queryClient.invalidateQueries({ queryKey: ['customer-history', id] });
      addToast({
        type: 'success',
        title: 'Customer Archived',
        description: 'Customer record has been archived and hidden from active technician selection.',
      });
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Archive Failed',
        description: err.response?.data?.message || 'Failed to archive customer.',
      });
    },
  });
}

export function useUnarchiveCustomer() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => customerService.unarchive(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      queryClient.invalidateQueries({ queryKey: ['customer-history', id] });
      addToast({
        type: 'success',
        title: 'Customer Reactivated',
        description: 'Customer has been unarchived and restored to active directory.',
      });
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Reactivation Failed',
        description: err.response?.data?.message || 'Failed to reactivate customer.',
      });
    },
  });
}

export function usePermanentDeleteCustomer() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => customerService.permanentDelete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.removeQueries({ queryKey: ['customer', id] });
      queryClient.removeQueries({ queryKey: ['customer-history', id] });
      addToast({
        type: 'success',
        title: 'Customer Permanently Deleted',
        description: 'Customer record has been permanently deleted from the database.',
      });
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Permanent Delete Failed',
        description:
          err.response?.data?.message ||
          'Customer cannot be deleted because linked operational or financial records exist.',
      });
    },
  });
}

export function useAddCustomerLocation() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({
      customerId,
      payload,
    }: {
      customerId: number;
      payload: CreateCustomerLocationPayload;
    }) => customerService.addLocation(customerId, payload),
    onSuccess: (newLoc, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['customer-locations', variables.customerId],
      });
      queryClient.invalidateQueries({ queryKey: ['customer', variables.customerId] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      addToast({
        type: 'success',
        title: 'Location Added',
        description: `Saved "${newLoc.locationName}" for this client.`,
      });
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Location Save Failed',
        description: err.response?.data?.message || 'Failed to add service location.',
      });
    },
  });
}
