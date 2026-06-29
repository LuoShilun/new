import { create } from 'zustand';
import apiClient from '../api/client';
import type { DashboardStats, DashboardCharts } from '../types';

interface DashboardState {
  stats: DashboardStats | null;
  charts: DashboardCharts | null;
  loading: boolean;
  fetchStats: () => Promise<void>;
  fetchCharts: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  stats: null,
  charts: null,
  loading: false,

  fetchStats: async () => {
    try {
      const res: any = await apiClient.get('/dashboard/stats');
      set({ stats: res.data as DashboardStats });
    } catch {
      // silent
    }
  },

  fetchCharts: async () => {
    try {
      const res: any = await apiClient.get('/dashboard/charts');
      set({ charts: res.data as DashboardCharts });
    } catch {
      // silent
    }
  },
}));
