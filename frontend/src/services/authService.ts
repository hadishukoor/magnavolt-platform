import { apiClient } from './apiClient';
import { LoginResponse } from '../types/auth.types';
import { LoginFormData } from '../features/auth/schemas/loginSchema';

export const authService = {
  login: async (credentials: LoginFormData): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', credentials);
    return response.data;
  },
};
