import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const requireAuthToken = () => {
  const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
  if (!token) {
    throw new Error('Please sign in again to start a therapy session.');
  }
  return token;
};

export const therapyService = {
  startSession: async () => {
    requireAuthToken();
    return API.post('/therapy/start').then(r => r.data);
  },

  sendMessage: (message, sessionId) =>
    API.post('/therapy/message', { message, sessionId }).then(r => r.data),

  closeSession: (sessionId) =>
    API.post('/therapy/close', { sessionId }).then(r => r.data),

  getHistory: () =>
    API.get('/therapy/history').then(r => r.data),

  getSessionById: (id) =>
    API.get(`/therapy/history/${id}`).then(r => r.data),
};