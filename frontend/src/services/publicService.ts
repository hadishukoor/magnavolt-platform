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
  urgency?: number; // 1 = Routine, 2 = Priority, 3 = Emergency
  locationName?: string;
  locationArea?: string;
  serviceAddress?: string;
  landmarkNotes?: string;
  mapUrl?: string;
  attachments?: File[];
}

export interface PublicInquiryResult {
  referenceCode: string;
  message: string;
  createdAt: string;
}

export const publicService = {
  submitInquiry: async (payload: CreatePublicInquiryPayload): Promise<PublicInquiryResult> => {
    const formData = new FormData();
    formData.append('firstName', payload.firstName);
    formData.append('lastName', payload.lastName);
    formData.append('phone', payload.phone);
    formData.append('email', payload.email);
    formData.append('problemDescription', payload.problemDescription);
    formData.append('urgency', String(payload.urgency || 1));

    if (payload.companyName) formData.append('companyName', payload.companyName);
    if (payload.equipmentType) formData.append('equipmentType', payload.equipmentType);
    if (payload.preferredVisitDate) formData.append('preferredVisitDate', payload.preferredVisitDate);
    if (payload.locationName) formData.append('locationName', payload.locationName);
    if (payload.locationArea) formData.append('locationArea', payload.locationArea);
    if (payload.serviceAddress) formData.append('serviceAddress', payload.serviceAddress);
    if (payload.landmarkNotes) formData.append('landmarkNotes', payload.landmarkNotes);
    if (payload.mapUrl) formData.append('mapUrl', payload.mapUrl);

    if (payload.attachments && payload.attachments.length > 0) {
      payload.attachments.forEach((file) => {
        formData.append('attachments', file);
      });
    }

    const response = await apiClient.post<PublicInquiryResult>('/api/public/inquiry', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },
};
