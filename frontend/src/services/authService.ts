import axios from 'axios';
import { apiClient } from './apiClient';
import { LoginResponse } from '../types/auth.types';
import { LoginFormData } from '../features/auth/schemas/loginSchema';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5042';

export const authService = {
  login: async (credentials: LoginFormData, sessionId?: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', {
      ...credentials,
      sessionId,
    });
    return response.data;
  },

  refreshToken: async (
    token: string | null,
    refreshToken: string,
    sessionId?: string | null
  ): Promise<LoginResponse> => {
    // Use raw axios instance to prevent recursive 401 interception on refresh failure
    const response = await axios.post<LoginResponse>(
      `${BASE_URL}/api/auth/refresh`,
      { token, refreshToken, sessionId },
      { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
    );
    return response.data;
  },

  logout: async (refreshToken?: string | null): Promise<void> => {
    try {
      if (refreshToken) {
        await axios.post(
          `${BASE_URL}/api/auth/logout`,
          { refreshToken },
          { headers: { 'Content-Type': 'application/json' }, timeout: 5000 }
        );
      }
    } catch {
      // Best effort remote revocation
    }
  },
};
