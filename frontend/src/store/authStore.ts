/**
 * Auth Store - Zustand store for authentication state.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthTokens } from '@/types';
import api from '@/lib/api';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  googleLogin: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  updateAccessToken: (token: string) => void;
  fetchProfile: () => Promise<void>;
}

interface RegisterData {
  email: string;
  username: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/login/', { email, password });
          const { user, tokens } = response.data;
          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (data: RegisterData) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/register/', data);
          const { user, tokens } = response.data;
          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      googleLogin: async (token: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/google/', { token });
          const { user, tokens } = response.data;
          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        const { tokens } = get();
        try {
          if (tokens?.refresh) {
            await api.post('/auth/logout/', { refresh: tokens.refresh });
          }
        } catch {
          // Ignore logout errors
        }
        set({ user: null, tokens: null, isAuthenticated: false });
      },

      updateProfile: async (data: Partial<User>) => {
        const response = await api.patch('/auth/profile/', data);
        set({ user: response.data });
      },

      updateAccessToken: (token: string) => {
        const { tokens } = get();
        if (tokens) {
          set({ tokens: { ...tokens, access: token } });
        }
      },

      fetchProfile: async () => {
        try {
          const response = await api.get('/auth/profile/');
          set({ user: response.data });
        } catch {
          // Token might be expired
        }
      },
    }),
    {
      name: 'intervuex-auth',
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
