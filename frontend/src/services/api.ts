import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const isLocalhostUrl = rawApiUrl ? /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(rawApiUrl) : false;
const API_BASE_URL = rawApiUrl && !(import.meta.env.PROD && isLocalhostUrl) ? rawApiUrl : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('creditboost_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (!['/login', '/register', '/'].includes(currentPath)) {
        localStorage.removeItem('creditboost_token');
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export default api;
