import axios from 'axios';
import config, { log } from '../config/config';

// Get API URL from configuration
const API_URL = config.API_URL;

export const api = axios.create({
  baseURL: API_URL,
  timeout: config.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    log('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    log('Response error:', error.response?.data || error.message);
    
    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401) {
      // Token might be expired, handle logout
      log('Unauthorized access - token might be expired');
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/token', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/users/me'),
  updateProfile: (userData) => api.put('/users/me', userData),
};

export const productsAPI = {
  getAll: () => api.get('/products/'),
  getById: (id) => api.get(`/products/${id}`),
  create: (productData) => api.post('/products/', productData),
  update: (id, productData) => api.put(`/products/${id}`, productData),
  delete: (id) => api.delete(`/products/${id}`),
};

export const exportsAPI = {
  getAll: () => api.get('/exports/'),
  getById: (id) => api.get(`/exports/${id}`),
  create: (exportData) => api.post('/exports/', exportData),
  update: (id, exportData) => api.put(`/exports/${id}`, exportData),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};