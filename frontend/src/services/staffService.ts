import { apiClient } from './apiClient';

export interface StaffMemberDto {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  roleTitle: string;
  isActive: boolean;
  remarks?: string;
  expertiseTags?: string[];
}

export const staffService = {
  getAll: async (): Promise<StaffMemberDto[]> => {
    const response = await apiClient.get<StaffMemberDto[]>('/api/staff');
    return response.data;
  },
};
