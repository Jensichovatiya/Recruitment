import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://192.168.1.20:55462/api/', // Consistent with Career Site API port
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
