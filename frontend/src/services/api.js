import axios from 'axios';

// Base URL for API - change this to match your backend URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 Unauthorized - token expired or invalid
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    // Handle network errors
    if (!error.response) {
      error.message = 'Network error. Please check your connection.';
    }
    
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: (email, password) => {
    return api.post('/auth/login', { email, password });
  },
  
  signup: (email, password, role) => {
    return api.post('/auth/signup', { email, password, role });
  },
  
  logout: () => {
    return api.post('/auth/logout');
  },
  
  verify: () => {
    return api.get('/auth/verify');
  },
  
  getProfile: () => {
    return api.get('/auth/profile');
  }
};

// File API
export const fileAPI = {
  // Get upload URL for file upload
  getUploadURL: (fileData) => {
    return api.post('/files/upload-request', fileData);
  },
  
  // List all files with pagination
  listFiles: (params = {}) => {
    return api.get('/files', { params });
  },
  
  // Get download URL for a file
  getDownloadURL: (fileId) => {
    return api.get(`/files/download/${fileId}`);
  },
  
  // Get file details
  getFileDetails: (fileId) => {
    return api.get(`/files/${fileId}`);
  },
  
  // Delete a file
  deleteFile: (fileId) => {
    return api.delete(`/files/${fileId}`);
  },
  
  // Get file statistics
  getFileStats: () => {
    return api.get('/files/stats/overview');
  },
  
  // Get user's uploaded files
  getMyUploads: (params = {}) => {
    return api.get('/files/my-uploads', { params });
  },
  
  // Search files
  searchFiles: (query, params = {}) => {
    return api.get('/files/search', { 
      params: { 
        q: query, 
        ...params 
      } 
    });
  }
};

// Health check API
export const healthAPI = {
  check: () => {
    return api.get('/health', { baseURL: API_BASE_URL.replace('/api', '') });
  }
};

// Export the main api instance for custom requests
export default api;
