import api from './api';
import type { RecommendationItem } from '@/types';

export const recommendationService = {
  async getRecommendations() {
    const { data } = await api.get<{
      success: boolean;
      recommendations: RecommendationItem[];
      counts: { total: number; pending: number; inProgress: number; completed: number };
    }>('/recommendations');
    return data;
  },

  async updateStatus(id: string, status: 'pending' | 'in_progress' | 'completed') {
    const { data } = await api.patch(`/recommendations/${id}`, { status });
    return data;
  },

  async refresh() {
    const { data } = await api.post('/recommendations/refresh');
    return data;
  },
};
