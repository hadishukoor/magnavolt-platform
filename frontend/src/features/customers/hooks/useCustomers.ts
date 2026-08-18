import { useQuery } from '@tanstack/react-query';
import { customerService, CustomerLookupDto } from '../../../services/customerService';

export function useCustomers(search?: string) {
  return useQuery<CustomerLookupDto[]>({
    queryKey: ['customers', search],
    queryFn: () => customerService.getAll(search),
    staleTime: 30000,
  });
}
