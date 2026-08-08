import { apiClient } from './apiClient';
import { CompanySettings } from '../types/company.types';

export interface CompanyPublicInfo {
  companyName: string;
  address: string;
  city: string;
  contactPhone: string;
  contactEmail: string;
  website: string;
}

export const companyService = {
  getSettings: async (): Promise<CompanySettings> => {
    const response = await apiClient.get<CompanySettings>('/api/company/settings');
    return response.data;
  },

  updateSettings: async (settings: CompanySettings): Promise<CompanySettings> => {
    const response = await apiClient.put<CompanySettings>('/api/company/settings', settings);
    return response.data;
  },

  getPublicInfo: async (): Promise<CompanyPublicInfo> => {
    const response = await apiClient.get<CompanyPublicInfo>('/api/public/company');
    return response.data;
  },
};
