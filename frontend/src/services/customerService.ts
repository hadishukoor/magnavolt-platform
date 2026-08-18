import { apiClient } from './apiClient';

export interface CustomerLookupDto {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  companyId?: number;
  companyName?: string;
  locationArea?: string;
  serviceAddress?: string;
}

export const customerService = {
  getAll: async (search?: string): Promise<CustomerLookupDto[]> => {
    const params = search ? { search } : {};
    const response = await apiClient.get<CustomerLookupDto[]>('/api/customers', { params });
    return response.data;
  },
};
