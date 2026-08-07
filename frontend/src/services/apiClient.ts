import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5042',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Inject JWT Bearer Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token || localStorage.getItem('magnavolt_jwt_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Session Expiration & Network Errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    const errorMessage = data?.message || data?.error || error.message || 'An unexpected error occurred.';

    if (status === 401) {
      const wasAuthenticated = useAuthStore.getState().isAuthenticated;
      useAuthStore.getState().logout();
      if (wasAuthenticated) {
        useToastStore.getState().addToast({
          type: 'error',
          title: 'Session Expired',
          description: 'Your session has expired. Please sign in again.',
        });
      }
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = `/login?returnUrl=${encodeURIComponent(window.location.pathname)}`;
      }
    } else if (status === 403) {
      useToastStore.getState().addToast({
        type: 'warning',
        title: 'Access Denied',
        description: errorMessage || 'You do not have permission to perform this action.',
      });
    } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      useToastStore.getState().addToast({
        type: 'error',
        title: 'Connection Timeout',
        description: 'The backend server took too long to respond. Please verify connection.',
      });
    } else if (!error.response) {
      useToastStore.getState().addToast({
        type: 'error',
        title: 'Network Error',
        description: 'Unable to reach the MAGNAVOLT backend server.',
      });
    }

    return Promise.reject(error);
  }
);
