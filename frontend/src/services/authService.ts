import api from './api';
import type { EmploymentType, User } from '@/types';

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export const authService = {
  async register(payload: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  async demoLogin(): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/demo-login');
    return data;
  },

  async resetDemo(): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/demo-reset');
    return data;
  },

  async getMe(): Promise<{ success: boolean; user: User }> {
    const { data } = await api.get<{ success: boolean; user: User }>('/auth/me');
    return data;
  },

  async completeOnboarding(payload: {
    name: string;
    email: string;
    monthlyIncome: number;
    employmentType: EmploymentType;
    existingCreditCardsCount: number;
    activeLoansCount: number;
    outstandingLoanAmount: number;
    activeCreditAccountsCount: number;
    totalCreditLimitEstimate?: number;
    totalCardBalanceEstimate?: number;
    recentInquiries?: number;
  }) {
    const { data } = await api.post('/users/onboarding', payload);
    return data;
  },

  async updateProfile(payload: {
    name?: string;
    monthlyIncome?: number;
    employmentType?: EmploymentType;
    recentInquiries?: number;
  }) {
    const { data } = await api.put('/users/profile', payload);
    return data;
  },
};
