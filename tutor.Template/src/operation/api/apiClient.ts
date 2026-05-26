import axios from 'axios';

const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_RECRUITMENT_API_URL}/api/`, // Consistent with Career Site API port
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
