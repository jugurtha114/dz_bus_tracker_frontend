import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { Storage, StorageKeys } from '@utils/storage';
import { logger } from '@utils/logger';
import { API_BASE_URL, ENDPOINTS } from './endpoints';
import type { ApiError } from './types';

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  refreshQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token!)
  );
  refreshQueue = [];
}

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach Bearer token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await Storage.get(StorageKeys.ACCESS_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — token refresh with queue
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers = {
              ...originalRequest.headers,
              Authorization: `Bearer ${token}`,
            };
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await Storage.get(StorageKeys.REFRESH_TOKEN);
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(
          `${API_BASE_URL}${ENDPOINTS.AUTH.REFRESH}`,
          { refresh: refreshToken }
        );

        await Storage.set(StorageKeys.ACCESS_TOKEN, data.access);
        processQueue(null, data.access);

        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${data.access}`,
        };
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await Storage.delete(StorageKeys.ACCESS_TOKEN);
        await Storage.delete(StorageKeys.REFRESH_TOKEN);
        // Emit auth failure event for auth store to handle
        authFailureCallbacks.forEach((cb) => cb());
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const apiError: ApiError = {
      status: error.response?.status ?? 0,
      message: error.response?.data?.detail ?? error.message ?? 'Unknown error',
      detail: error.response?.data?.detail,
      errors: error.response?.data,
    };
    logger.error('API Error', apiError);
    return Promise.reject(apiError);
  }
);

// Auth failure callbacks (auth store registers itself)
const authFailureCallbacks: Array<() => void> = [];
export const onAuthFailure = (cb: () => void) => {
  authFailureCallbacks.push(cb);
  return () => {
    const idx = authFailureCallbacks.indexOf(cb);
    if (idx >= 0) authFailureCallbacks.splice(idx, 1);
  };
};

export default apiClient;
