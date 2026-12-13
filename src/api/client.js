import axios from 'axios';

const baseURL = `${import.meta.env.VITE_API_URL || ''}/api`;
export const TOKEN_KEY = 'eventra.token';

const api = axios.create({ baseURL, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data || {};
    if (status === 401 && !error.config.url.includes('/auth/login')) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('eventra:logout'));
    }
    const err = new Error(payload.message || (error.code === 'ECONNABORTED' ? 'The server took too long to respond' : 'Cannot reach the server. Check that the API is running.'));
    err.status = status;
    err.fieldErrors = payload.errors;
    return Promise.reject(err);
  }
);

/** Resolve stored image paths (/uploads/...) to a full URL. */
export const assetUrl = (url) => {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  return `${import.meta.env.VITE_API_URL || ''}${url}`;
};

export default api;
