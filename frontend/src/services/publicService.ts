import { apiClient } from './apiClient';

export interface CreatePublicInquiryPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  companyName?: string;
  equipmentType?: string;
  problemDescription: string;
  preferredVisitDate?: string;
}

export interface PublicInquiryResult {
  referenceCode: string;
  message: string;
  createdAt: string;
}

export const publicService = {
  submitInquiry: async (payload: CreatePublicInquiryPayload): Promise<PublicInquiryResult> => {
    const response = await apiClient.post<PublicInquiryResult>('/api/public/inquiry', payload);
    return response.data;
  },
};
