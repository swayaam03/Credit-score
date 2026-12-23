import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CalendarClock, CheckCircle2, Clock, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { paymentService } from '@/services/paymentService';
import { accountService } from '@/services/accountService';
import { getApiErrorMessage } from '@/services/api';
import type { CreditAccount, PaymentItem } from '@/types';
import { formatCurrency, formatDate, formatPaymentType } from '@/utilities/formatters';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';

const paymentFormSchema = z.object({
  title: z.string().trim().min(2, 'Title is required'),
  paymentType: z.enum(['credit_card_bill', 'emi', 'loan_installment', 'other']),
  accountId: z.string().optional(),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  dueDate: z.string().min(1, 'Due date is required'),
  notes: z.string().trim().max(300).optional(),
});

type PaymentFormValues = z.infer<typeof paymentFormSchema>;

export function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [accounts, setAccounts] = useState<CreditAccount[]>([]);
  const [summary, setSummary] = useState({ total: 0, overdue: 0, dueSoon: 0, upcoming: 0, paid: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema) as never,
    defaultValues: {
      paymentType: 'credit_card_bill',
      dueDate: new Date().toISOString().slice(0, 10),
    },
  });

  const loadData = () => {
    Promise.all([paymentService.getPayments(statusFilter), accountService.getAccounts()])
      .then(([payRes, accRes]) => {
        setPayments(payRes.payments);
        setSummary(payRes.summary);
        setAccounts(accRes.accounts);
      })
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const onCreatePayment = async (values: PaymentFormValues) => {
    try {
      setSubmitting(true);
      await paymentService.createPayment({
        ...values,
        accountId: values.accountId || null,
      });
      toast.success('Payment reminder scheduled.');
      setModalOpen(false);
      reset();
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      const res = await paymentService.markPaid(id);
      toast.success(res.message);
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await paymentService.deletePayment(id);
      toast.success('Payment deleted.');
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const statusBadge = (status: PaymentItem['effectiveStatus']) => {
    switch (status) {
      case 'paid':
        return <Badge variant="success">Paid</Badge>;
      case 'overdue':
        return <Badge variant="danger">Overdue</Badge>;
      case 'due_soon':
        return <Badge variant="warning">Due Soon</Badge>;
      default:
        return <Badge variant="blue">Upcoming</Badge>;
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
              Payments
            </h1>
            <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
              Manage upcoming bills, loan EMIs, overdue obligations, and payment history.
            </p>
          </div>
          <Button
            variant="navy"
            onClick={() => {
              reset({
                title: '',
                paymentType: 'credit_card_bill',
                accountId: '',
                amount: 5000,
                dueDate: new Date().toISOString().slice(0, 10),
                notes: '',
              });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Payment
          </Button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Overdue', count: summary.overdue, icon: AlertCircle, tone: 'bg-[#F9E6EE] text-[#C24557]' },
            { label: 'Due Soon (≤5d)', count: summary.dueSoon, icon: Clock, tone: 'bg-[#FBE9D8] text-[#B4731E]' },
            { label: 'Upcoming', count: summary.upcoming, icon: CalendarClock, tone: 'bg-[#E5EDFF] text-[#3254CE]' },
            { label: 'Paid', count: summary.paid, icon: CheckCircle2, tone: 'bg-[#E1F3E9] text-[#1E8657]' },
          ].map(({ label, count, icon: Icon, tone }) => (
            <Card key={label} hoverable className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#777D85] dark:text-slate-400">{label}</p>
                <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#17191D] dark:text-white">
                  {count}
                </p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </Card>
          ))}
        </div>

        {/* Filter Pill Group */}
        <div className="inline-flex flex-wrap gap-1 rounded-full border border-[#E8E9E8] bg-white p-1 dark:border-slate-800 dark:bg-[#151922]">
          {[
            { val: 'all', label: 'All Payments' },
            { val: 'upcoming', label: 'Upcoming' },
            { val: 'due_soon', label: 'Due Soon' },
            { val: 'overdue', label: 'Overdue' },
            { val: 'paid', label: 'Payment History' },
          ].map((tab) => (
            <button
              key={tab.val}
              type="button"
              onClick={() => setStatusFilter(tab.val)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === tab.val
                  ? 'bg-[#17191D] text-white dark:bg-white dark:text-[#17191D]'
                  : 'text-[#777D85] hover:text-[#17191D] dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : payments.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No payment records in this view"
            description="Schedule your credit card bills and monthly EMIs to receive due-date alerts and track on-time history."
            action={
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="h-4 w-4" /> Schedule Payment
              </Button>
            }
          />
        ) : (
          <Card className="overflow-hidden">
            {/* Desktop Clean Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EFEFEF] bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8] dark:border-slate-800 dark:bg-slate-900/40">
                    <th className="py-3.5 pl-6 pr-4">Payment / Lender</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Due Date</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFEF] dark:divide-slate-800">
                  {payments.map((pay) => (
                    <tr
                      key={pay._id}
                      className="transition hover:bg-[#FAFAFA] dark:hover:bg-slate-800/30"
                    >
                      <td className="py-4 pl-6 pr-4">
                        <p className="font-semibold text-[#17191D] dark:text-white">{pay.title}</p>
                        <p className="text-xs text-[#777D85]">
                          {typeof pay.accountId === 'object' && pay.accountId?.lenderName
                            ? pay.accountId.lenderName
                            : 'General obligation'}
                          {pay.notes ? ` · ${pay.notes}` : ''}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant="default">{formatPaymentType(pay.paymentType)}</Badge>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#777D85] tabular-nums">
                        <span className="font-medium text-[#17191D] dark:text-slate-200">
                          {formatDate(pay.dueDate)}
                        </span>
                        {pay.paidDate && (
                          <span className="block text-[11px] text-[#29A66F]">
                            Paid {formatDate(pay.paidDate)}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 font-bold tabular-nums text-[#17191D] dark:text-white">
                        {formatCurrency(pay.amount)}
                      </td>
                      <td className="py-4 px-4">{statusBadge(pay.effectiveStatus)}</td>
                      <td className="py-4 pl-4 pr-6 text-right">
                        <div className="inline-flex items-center gap-2">
                          {pay.effectiveStatus !== 'paid' && (
                            <Button size="sm" variant="outline" onClick={() => handleMarkPaid(pay._id)}>
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#29A66F]" /> Mark Paid
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(pay._id)}
                            title="Delete payment"
                          >
                            <Trash2 className="h-4 w-4 text-[#E16B79]" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[#EFEFEF] dark:divide-slate-800">
              {payments.map((pay) => (
                <div key={pay._id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        {statusBadge(pay.effectiveStatus)}
                        <Badge variant="default">{formatPaymentType(pay.paymentType)}</Badge>
                      </div>
                      <p className="mt-1.5 font-semibold text-[#17191D] dark:text-white">{pay.title}</p>
                      <p className="text-xs text-[#777D85]">Due {formatDate(pay.dueDate)}</p>
                    </div>
                    <span className="font-bold tabular-nums text-[#17191D] dark:text-white">
                      {formatCurrency(pay.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    {pay.effectiveStatus !== 'paid' && (
                      <Button size="sm" variant="outline" onClick={() => handleMarkPaid(pay._id)}>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#29A66F]" /> Mark Paid
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(pay._id)} title="Delete payment">
                      <Trash2 className="h-4 w-4 text-[#E16B79]" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Add Payment Reminder"
          description="Schedule an EMI or credit card statement bill."
        >
          <form onSubmit={handleSubmit(onCreatePayment)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Payment Title</Label>
              <Input id="title" placeholder="e.g. HDFC Regalia Monthly Bill" {...register('title')} />
              {errors.title && <p className="text-xs text-[#E16B79]">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="paymentType">Payment Type</Label>
                <Select id="paymentType" {...register('paymentType')}>
                  <option value="credit_card_bill">Credit Card Bill</option>
                  <option value="emi">Monthly EMI</option>
                  <option value="loan_installment">Loan Installment</option>
                  <option value="other">Other</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="accountId">Linked Account (Optional)</Label>
                <Select id="accountId" {...register('accountId')}>
                  <option value="">None</option>
                  {accounts.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.lenderName}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input id="amount" type="number" min={1} {...register('amount')} />
                {errors.amount && <p className="text-xs text-[#E16B79]">{errors.amount.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input id="dueDate" type="date" {...register('dueDate')} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Input id="notes" placeholder="e.g. Autopay enabled or statement due" {...register('notes')} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="navy" disabled={submitting}>
                {submitting ? 'Saving...' : 'Schedule Payment'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
