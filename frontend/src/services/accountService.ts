import api from './api';
import type { CreditAccount } from '@/types';

export const accountService = {
  async getAccounts(params?: { search?: string; accountType?: string; status?: string }) {
    const { data } = await api.get<{ success: boolean; accounts: CreditAccount[] }>('/accounts', { params });
    return data;
  },

  async createAccount(payload: Omit<CreditAccount, '_id' | 'createdAt'>) {
    const { data } = await api.post('/accounts', payload);
    return data;
  },

  async updateAccount(id: string, payload: Partial<Omit<CreditAccount, '_id'>>) {
    const { data } = await api.put(`/accounts/${id}`, payload);
    return data;
  },

  async deleteAccount(id: string) {
    const { data } = await api.delete(`/accounts/${id}`);
    return data;
  },
};
