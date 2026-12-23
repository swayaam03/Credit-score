import api from './api';
import type { PaymentItem } from '@/types';

export const paymentService = {
  async getPayments(status = 'all') {
    const { data } = await api.get<{
      success: boolean;
      payments: PaymentItem[];
      summary: { total: number; overdue: number; dueSoon: number; upcoming: number; paid: number };
    }>('/payments', { params: { status } });
    return data;
  },

  async createPayment(payload: {
    accountId?: string | null;
    title: string;
    paymentType: 'credit_card_bill' | 'emi' | 'loan_installment' | 'other';
    amount: number;
    dueDate: string;
    notes?: string;
  }) {
    const { data } = await api.post('/payments', payload);
    return data;
  },

  async markPaid(id: string) {
    const { data } = await api.patch(`/payments/${id}/pay`);
    return data;
  },

  async deletePayment(id: string) {
    const { data } = await api.delete(`/payments/${id}`);
    return data;
  },
};
