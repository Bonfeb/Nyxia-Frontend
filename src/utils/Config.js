import axios from 'axios';

const backendMap = {
  'localhost': 'http://localhost:8000',
  '127.0.0.1': 'http://localhost:8000',
  '192.168.100.4': 'http://192.168.100.4:8000',
  '10.8.125.8': 'http://10.8.125.8:8000',
};

const backendURL = backendMap[window.location.hostname] || 'https://api.example.com';

// Create axios instance with base URL
const api = axios.create({
  baseURL: backendURL, // Django backend URL
  timeout: 10000,
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Changed from 'authToken' to 'token'
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token'); // Changed from 'authToken' to 'token'
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;