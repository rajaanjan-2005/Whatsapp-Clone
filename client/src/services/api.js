import axios from 'axios';

// Axios instance — proxy in vite.config.js handles /api → localhost:5000
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Add a request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('wa_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── User APIs ─────────────────────────────────────────────────────────────────
export const loginUser = (identifier) => api.post('/users/login', { identifier });
export const registerUser = (identifier) => api.post('/users/register', { identifier });
export const getMe = () => api.get('/users/me');
export const getUsers = () => api.get('/users');

// ── Message APIs ──────────────────────────────────────────────────────────────
export const getMessages = (senderId, receiverId) =>
  api.get(`/messages?sender=${senderId}&receiver=${receiverId}`);

export const sendMessage = (sender, receiver, content) =>
  api.post('/messages', { sender, receiver, content });

// Mark all messages from `sender` to `receiver` as read
export const markAsRead = (sender, receiver) =>
  api.put('/messages/read', { sender, receiver });

export default api;
