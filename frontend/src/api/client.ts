import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 10000,
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const msg = error.response?.data?.detail?.message || error.message || 'Request failed';
    return Promise.reject(new Error(msg));
  },
);

export default apiClient;
