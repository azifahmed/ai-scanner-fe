import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// System API
export const systemAPI = {
  getHealth: () => api.get('/system/health'),
  getStats: () => api.get('/system/stats'),
};

// Tenant API
export const tenantAPI = {
  getInfo: () => api.get('/tenant/info'),
  getStats: () => api.get('/tenant/stats'),
};

// Models API
export const modelsAPI = {
  getAll: () => api.get('/models'),
  getById: (id: string) => api.get(`/models/${id}`),
  register: (data: any) => api.post('/models/register', data),
  scanDocker: (data: any) => api.post('/models/scan/docker', data),
  scanLocal: (data: any) => api.post('/models/scan/local', data),
};

export default api;
