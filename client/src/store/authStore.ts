import { create } from 'zustand';
import api from '../services/api';

interface User {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  bio?: string;
  isOnline?: boolean;
  contacts?: User[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  addContact: (contactId: string) => Promise<void>;
  removeContact: (contactId: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  error: null,

  addContact: async (contactId) => {
    try {
      const response = await api.post('/users/contacts', { contactId });
      set((state) => ({
        user: state.user ? { ...state.user, contacts: response.data.data } : null
      }));
    } catch (error: any) {
      console.error('Failed to add contact', error);
      throw error;
    }
  },

  removeContact: async (contactId) => {
    try {
      const response = await api.delete(`/users/contacts/${contactId}`);
      set((state) => ({
        user: state.user ? { ...state.user, contacts: response.data.data } : null
      }));
    } catch (error: any) {
      console.error('Failed to remove contact', error);
      throw error;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token, refreshToken } = response.data.data ? response.data.data : response.data; // Handle structure variation
      // The controller returns: data: { _id, ..., token, refreshToken }
      // Wait, the controller returns data object which HAS token inside.
      // Adjusting to match controller:
      const data = response.data.data;
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('refreshToken', data.refreshToken);
      
      set({ user: data, token: data.token, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Login failed',
      });
      throw error;
    }
  },

  register: async (username, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/register', { username, email, password });
      const data = response.data.data;

      localStorage.setItem('token', data.token);
      localStorage.setItem('refreshToken', data.refreshToken);

      set({ user: data, token: data.token, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Registration failed',
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    set({ user: null, token: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    set({ isLoading: true });
    try {
      const response = await api.get('/auth/me');
      set({ user: response.data.data, isLoading: false });
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      set({ user: null, token: null, isLoading: false });
    }
  },
}));
