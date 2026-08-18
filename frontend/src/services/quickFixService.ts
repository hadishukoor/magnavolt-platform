import { apiClient } from './apiClient';
import { QuickFixRequestDto, QuickFixResultDto } from '../types/quickfix.types';

export const quickFixService = {
  create: async (data: QuickFixRequestDto): Promise<QuickFixResultDto> => {
    const response = await apiClient.post<QuickFixResultDto>('/api/quickfix', data);
    return response.data;
  },
};
