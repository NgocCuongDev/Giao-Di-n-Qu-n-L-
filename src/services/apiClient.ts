import axios from 'axios';

// Custom event name để AuthContext lắng nghe khi bị 401
export const AUTH_LOGOUT_EVENT = 'auth:logout';

const apiClient = axios.create({
  baseURL: 'http://localhost:5231/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: gắn token JWT vào mỗi request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: xử lý lỗi 401 bằng CustomEvent
// thay vì window.location.href để tránh reload trang mất state React
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Xóa token khỏi localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Phát event để AuthContext navigation qua React Router
      window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
