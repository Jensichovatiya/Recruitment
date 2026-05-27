import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:55462/api/', // Point to local JobRequirement.API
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
