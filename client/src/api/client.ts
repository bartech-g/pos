import axios, { type AxiosInstance, type AxiosError } from 'axios';
import type { ApiError } from '@/types';

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed in the future
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<ApiError>) => {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'An unexpected error occurred',
      statusCode: error.response?.status,
      error: error.response?.data?.error,
    };

    // Handle specific error cases
    const status = error.response?.status;
    if (status === 401) {
      // Handle unauthorized - could redirect to login in future
      console.error('Unauthorized access');
    } else if (status === 404) {
      console.error('Resource not found');
    } else if (status && status >= 500) {
      console.error('Server error');
    }

    return Promise.reject(apiError);
  }
);

export default apiClient;
