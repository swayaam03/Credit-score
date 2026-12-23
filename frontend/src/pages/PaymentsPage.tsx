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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D3A] dark:text-white">
              Payment & EMI Reminder System
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Track credit card bills and loan EMIs so no due date ever slips through the cracks.
            </p>
          </div>
          <Button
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
            <Plus className="h-4 w-4" /> Add Payment Reminder
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Overdue', count: summary.overdue, icon: AlertCircle, color: 'text-rose-600' },
            { label: 'Due Soon (≤5d)', count: summary.dueSoon, icon: Clock, color: 'text-amber-600' },
            { label: 'Upcoming', count: summary.upcoming, icon: CalendarClock, color: 'text-blue-600' },
            { label: 'Paid', count: summary.paid, icon: CheckCircle2, color: 'text-emerald-600' },
          ].map(({ label, count, icon: Icon, color }) => (
            <Card key={label} className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
                <p className={`mt-1 text-2xl font-extrabold ${color}`}>{count}</p>
              </div>
              <Icon className={`h-6 w-6 ${color} opacity-80`} />
            </Card>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { val: 'all', label: 'All Payments' },
            { val: 'overdue', label: 'Overdue' },
            { val: 'due_soon', label: 'Due Soon' },
            { val: 'upcoming', label: 'Upcoming' },
            { val: 'paid', label: 'Payment History (Paid)' },
          ].map((tab) => (
            <Button
              key={tab.val}
              size="sm"
              variant={statusFilter === tab.val ? 'navy' : 'outline'}
              onClick={() => setStatusFilter(tab.val)}
            >
              {tab.label}
            </Button>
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
          <div className="space-y-3">
            {payments.map((pay) => (
              <Card
                key={pay._id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {statusBadge(pay.effectiveStatus)}
                    <Badge variant="default">{formatPaymentType(pay.paymentType)}</Badge>
                    {typeof pay.accountId === 'object' && pay.accountId?.lenderName && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        · {pay.accountId.lenderName}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{pay.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Due Date: <strong className="text-slate-700 dark:text-slate-300">{formatDate(pay.dueDate)}</strong>
                    {pay.paidDate && ` · Paid on ${formatDate(pay.paidDate)}`}
                    {pay.notes && ` · ${pay.notes}`}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {formatCurrency(pay.amount)}
                  </span>
                  {pay.effectiveStatus !== 'paid' && (
                    <Button size="sm" onClick={() => handleMarkPaid(pay._id)}>
                      <CheckCircle2 className="h-4 w-4" /> Mark Paid
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(pay._id)} title="Delete payment">
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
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
              {errors.title && <p className="text-xs text-rose-600">{errors.title.message}</p>}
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
                {errors.amount && <p className="text-xs text-rose-600">{errors.amount.message}</p>}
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
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Schedule Payment'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
