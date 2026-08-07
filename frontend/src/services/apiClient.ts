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

// Response Interceptor: Catch 401 Unauthorized & Standard Errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    const errorMessage = data?.message || data?.error || error.message || 'An unexpected error occurred.';

    if (status === 401) {
      useAuthStore.getState().logout();
      useToastStore.getState().addToast({
        type: 'error',
        title: 'Session Expired',
        description: 'Please sign in again to continue.',
      });
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = `/login?returnUrl=${encodeURIComponent(window.location.pathname)}`;
      }
    } else if (status === 403) {
      useToastStore.getState().addToast({
        type: 'warning',
        title: 'Access Denied',
        description: errorMessage || 'You do not have permission to perform this action.',
      });
    } else if (status && status >= 500) {
      useToastStore.getState().addToast({
        type: 'error',
        title: 'Server Error',
        description: errorMessage || 'Internal backend error. Please try again later.',
      });
    }

    return Promise.reject(error);
  }
);
