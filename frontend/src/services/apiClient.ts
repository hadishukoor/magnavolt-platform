import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { authService } from './authService';
import { ROUTES } from '../app/routes';

const getBaseUrl = (): string => {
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

export const apiClient = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Inject active tab JWT Bearer Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response Interceptor: Silent Token Refresh & Operational Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const isAuthEndpoint =
      url.includes('/api/auth/login') ||
      url.includes('/api/auth/refresh') ||
      url.includes('/api/auth/logout');

    const data = error.response?.data as { message?: string; error?: string; title?: string } | undefined;

    // Sanitize message
    let rawMessage = data?.message || data?.error || data?.title || '';
    if (
      rawMessage.includes('Exception') ||
      rawMessage.includes('Sql') ||
      rawMessage.includes('stack') ||
      rawMessage.includes('line ')
    ) {
      rawMessage = 'A backend server error occurred. Please try again.';
    }
    const errorMessage = rawMessage || 'An unexpected operational error occurred.';

    // 401 Handling: Automatic Silent Token Renewal
    if (status === 401 && !isAuthEndpoint && originalRequest) {
      const { token, refreshToken, sessionId } = useAuthStore.getState();

      if (refreshToken && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise<string>((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((newToken) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
              }
              return apiClient(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const refreshed = await authService.refreshToken(token, refreshToken, sessionId);
          useAuthStore.getState().updateTokens(refreshed.token, refreshed.refreshToken);

          processQueue(null, refreshed.token);

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${refreshed.token}`;
          }

          return apiClient(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          await useAuthStore.getState().logout();

          useToastStore.getState().addToast({
            type: 'error',
            title: 'Session Expired',
            description: 'Your session has expired or was revoked. Please sign in again.',
          });

          if (!window.location.pathname.startsWith(ROUTES.AUTH.LOGIN)) {
            window.location.href = `${ROUTES.AUTH.LOGIN}?returnUrl=${encodeURIComponent(window.location.pathname)}`;
          }

          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      } else {
        // No refresh token available
        await useAuthStore.getState().logout();

        if (!window.location.pathname.startsWith(ROUTES.AUTH.LOGIN)) {
          window.location.href = `${ROUTES.AUTH.LOGIN}?returnUrl=${encodeURIComponent(window.location.pathname)}`;
        }
      }
    } else if (status === 403) {
      useToastStore.getState().addToast({
        type: 'warning',
        title: 'Access Restricted',
        description: errorMessage || 'You do not have permission to perform this operational action.',
      });
    } else if (status === 409) {
      useToastStore.getState().addToast({
        type: 'warning',
        title: 'Data Conflict',
        description: errorMessage || 'This record was modified by another operation. Please refresh.',
      });
    } else if (status === 422) {
      useToastStore.getState().addToast({
        type: 'error',
        title: 'Validation Error',
        description: errorMessage || 'Please review the highlighted form values.',
      });
    } else if (status === 500) {
      useToastStore.getState().addToast({
        type: 'error',
        title: 'System Interruption',
        description: 'The operation could not be completed. Please try again.',
      });
    } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      useToastStore.getState().addToast({
        type: 'error',
        title: 'Connection Timeout',
        description: 'The MAGNAVOLT backend took too long to respond. Please check connection and retry.',
      });
    } else if (!error.response && !isAuthEndpoint) {
      useToastStore.getState().addToast({
        type: 'error',
        title: 'Network Unavailable',
        description: 'Unable to connect to MAGNAVOLT technical services. Please check server availability.',
      });
    }

    return Promise.reject(error);
  }
);
