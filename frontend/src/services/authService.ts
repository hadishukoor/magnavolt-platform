import axios from 'axios';
import { apiClient } from './apiClient';
import { LoginResponse, ActiveSessionDto } from '../types/auth.types';
import { LoginFormData } from '../features/auth/schemas/loginSchema';

const getAuthBaseUrl = (): string => {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (configured && configured.trim() !== '') {
    return configured.trim();
  }
  // In production without an explicit API URL, use same-origin relative root (e.g. reverse proxy)
  if (import.meta.env.PROD) {
    return '';
  }
  return 'http://localhost:5042';
};

export const authService = {
  login: async (credentials: LoginFormData & { requiredRole?: string }, sessionId?: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', {
      ...credentials,
      sessionId,
      requiredRole: credentials.requiredRole,
    });
    return response.data;
  },

  refreshToken: async (
    token: string | null,
    refreshToken: string,
    sessionId?: string | null
  ): Promise<LoginResponse> => {
    const baseUrl = getAuthBaseUrl();
    const endpoint = baseUrl ? `${baseUrl}/api/auth/refresh` : '/api/auth/refresh';
    // Use raw axios instance to prevent recursive 401 interception on refresh failure
    const response = await axios.post<LoginResponse>(
      endpoint,
      { token, refreshToken, sessionId },
      { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
    );
    return response.data;
  },

  logout: async (refreshToken?: string | null): Promise<void> => {
    try {
      if (refreshToken) {
        const baseUrl = getAuthBaseUrl();
        const endpoint = baseUrl ? `${baseUrl}/api/auth/logout` : '/api/auth/logout';
        await axios.post(
          endpoint,
          { refreshToken },
          { headers: { 'Content-Type': 'application/json' }, timeout: 5000 }
        );
      }
    } catch {
      // Best effort remote revocation
    }
  },

  getActiveSessions: async (): Promise<ActiveSessionDto[]> => {
    const response = await apiClient.get<ActiveSessionDto[]>('/api/auth/admin/sessions');
    return response.data;
  },

  revokeSession: async (sessionId: string): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>(`/api/auth/admin/sessions/${encodeURIComponent(sessionId)}/revoke`);
    return response.data;
  },

  revokeUserSessions: async (userId: number): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>(`/api/auth/admin/users/${userId}/revoke-sessions`);
    return response.data;
  },
};
