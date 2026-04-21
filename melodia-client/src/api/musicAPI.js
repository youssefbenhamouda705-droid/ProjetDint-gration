import axios from 'axios';
import { API_URL } from '../utils/constants';

const api = axios.create({
  baseURL: `${API_URL}/api/music`,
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

const musicAPI = {
  // Genres
  getGenres: () => api.get('/genres'),

  // Artistes
  getArtists: (params) => api.get('/artists', { params }),
  getArtist: (id) => api.get(`/artists/${id}`),
  createArtist: (data) => api.post('/artists', data),
  updateArtist: (id, data) => api.put(`/artists/${id}`, data),
  deleteArtist: (id) => api.delete(`/artists/${id}`),

  // Albums
  getAlbums: (params) => api.get('/albums', { params }),
  getAlbum: (id) => api.get(`/albums/${id}`),
  createAlbum: (data) => api.post('/albums', data),
  updateAlbum: (id, data) => api.put(`/albums/${id}`, data),
  deleteAlbum: (id) => api.delete(`/albums/${id}`),

  // Morceaux
  getTracks: (params) => api.get('/tracks', { params }),
  getTrack: (id) => api.get(`/tracks/${id}`),
  createTrack: (data) => api.post('/tracks', data),
  updateTrack: (id, data) => api.put(`/tracks/${id}`, data),
  deleteTrack: (id) => api.delete(`/tracks/${id}`),
  playTrack: (id) => api.post(`/tracks/${id}/play`)
};

export default musicAPI;
