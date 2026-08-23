import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  customerService,
  CustomerSearchDto,
  CustomerDetailDto,
  CustomerLocationDto,
  QuickCreateCustomerPayload,
  CreateCustomerLocationPayload,
} from '../../../services/customerService';
import { useToastStore } from '../../../store/useToastStore';

export function useCustomers(search?: string) {
  return useQuery<CustomerSearchDto[]>({
    queryKey: ['customers', search],
    queryFn: () => customerService.getAll(search),
    staleTime: 30000,
  });
}

export function useCustomerSearch(query: string, enabled: boolean = true) {
  return useQuery<CustomerSearchDto[]>({
    queryKey: ['customers', 'search', query],
    queryFn: () => customerService.search(query),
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
