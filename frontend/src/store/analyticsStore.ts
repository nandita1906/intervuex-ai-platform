/**
 * Analytics Store - Dashboard and performance data.
 */

import { create } from 'zustand';
import type { DashboardData, PerformanceHistory } from '@/types';
import api from '@/lib/api';

interface WeakAreas {
  categories: Record<string, { average: number; count: number }>;
  speech: {
    avg_wpm: number;
    avg_filler_count: number;
    avg_clarity: number;
    avg_vocab_richness: number;
  };
  vision: {
    avg_eye_contact: number;
    avg_posture: number;
    avg_smile: number;
    avg_engagement: number;
  };
}

interface AnalyticsState {
  dashboard: DashboardData | null;
  history: PerformanceHistory[];
  weakAreas: WeakAreas | null;
  isLoading: boolean;

  fetchDashboard: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  fetchWeakAreas: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>()((set) => ({
  dashboard: null,
  history: [],
  weakAreas: null,
  isLoading: false,

  fetchDashboard: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/analytics/dashboard/');
      set({ dashboard: response.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchHistory: async () => {
    try {
      const response = await api.get('/analytics/history/');
      set({ history: response.data.history || [] });
    } catch {
      // Handle error
    }
  },

  fetchWeakAreas: async () => {
    try {
      const response = await api.get('/analytics/weak-areas/');
      set({ weakAreas: response.data });
    } catch {
      // Handle error
    }
  },
}));
