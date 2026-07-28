import axios from 'axios';
import type { AxiosRequestConfig, Method } from 'axios';

export interface ApiClientParams {
  url: string;
  method?: Method;
  data?: unknown;
  headers?: Record<string, string>;
  isPrivate?: boolean;
  isFormData?: boolean;
  host?: string; // custom base URL if needed
}

// Replace with your actual environment variable or default backend URL
const DEFAULT_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * A common API client function to make requests without calling axios directly every time.
 * Supports public/private routes, custom headers, and FormData.
 */
export const apiClient = async <T = unknown>({
  url,
  method = 'GET',
  data = null,
  headers = {},
  isPrivate = false,
  isFormData = false,
  host,
}: ApiClientParams): Promise<T> => {
  const config: AxiosRequestConfig = {
    url,
    method,
    baseURL: host || DEFAULT_BASE_URL,
    data,
    headers: { ...headers },
  };

  // 1. Handle Private requests (Authentication)
  if (isPrivate) {
    // Retrieve token from your preferred storage (localStorage, cookies, Zustand, etc.)
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    } else {
      console.warn("apiClient: isPrivate is true, but no token was found in localStorage.");
    }
  }

  // 2. Handle Content-Type
  if (isFormData) {
    config.headers = {
      ...config.headers,
      'Content-Type': 'multipart/form-data',
    };
  } else {
    // Set default JSON content type if not overridden
    if (!config.headers!['Content-Type']) {
      config.headers!['Content-Type'] = 'application/json';
    }
  }

  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    // You can add global error handling here (e.g., redirecting to login on 401)
    console.error(`API Error [${method} ${url}]:`, error);
    throw error;
  }
};
