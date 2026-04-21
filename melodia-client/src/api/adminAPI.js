import axios from 'axios';
import { API_URL } from '../utils/constants';

const api = axios.create({
  baseURL: `${API_URL}/api/admin`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('melodia_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('melodia_token');
      localStorage.removeItem('melodia_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const adminAPI = {
  // Dashboard stats
  getStats: () => api.get('/stats'),

  // Users management
  getUsers: (params) => api.get('/users', { params }),
  updateUserStatus: (id, statut) => api.patch(`/users/${id}/status`, { statut }),
  deleteUser: (id) => api.delete(`/users/${id}`),
  exportUsers: (params) => api.get('/users/export', { params })
};

export default adminAPI;
