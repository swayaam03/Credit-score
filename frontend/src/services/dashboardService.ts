import api from './api';
import type { DashboardResponse } from '@/types';

export const dashboardService = {
  async getDashboard(): Promise<DashboardResponse> {
    const { data } = await api.get<DashboardResponse>('/dashboard');
    return data;
  },

  async getProgress() {
    const { data } = await api.get('/progress');
    return data;
  },
};
