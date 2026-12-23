import api from './api';
import type { CreditFactor, ModelWeights } from '@/types';

export const analysisService = {
  async getAnalysis() {
    const { data } = await api.get<{
      success: boolean;
      currentScore: number;
      previousScore: number;
      scoreCategory: string;
      recentInquiries: number;
      modelWeights: ModelWeights;
      defaultWeights: ModelWeights;
      factors: CreditFactor[];
      metrics: Record<string, number>;
      methodologyNote: string;
    }>('/analysis');
    return data;
  },

  async updateWeights(weights: ModelWeights) {
    const { data } = await api.put('/analysis/weights', weights);
    return data;
  },

  async updateInquiries(recentInquiries: number) {
    const { data } = await api.put('/analysis/inquiries', { recentInquiries });
    return data;
  },
};
