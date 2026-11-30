import axios from 'axios';

/** Cookies carry the JWTs; never store tokens in JS. */
export const api = axios.create({ baseURL: '/api', withCredentials: true, timeout: 15_000 });

let refreshing: Promise<unknown> | null = null;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    const url: string = original?.url ?? '';
    if (error.response?.status === 401 && !original._retry && !url.includes('/auth/')) {
      original._retry = true;
      refreshing ??= api.post('/auth/refresh').finally(() => (refreshing = null));
      try { await refreshing; return api(original); } catch { /* fall through */ }
    }
    return Promise.reject(error);
  },
);

/** Backend error shape: { statusCode, message, error, timestamp, path } */
export const errorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.filter((part): part is string => typeof part === 'string').join(', ');
    if (typeof message === 'string' && message) return message;
    if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
    if (!error.response) return 'Unable to reach the server. Check your connection and try again.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'The request failed. Please try again.';
};
