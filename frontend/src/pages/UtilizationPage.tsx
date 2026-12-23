import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, Calculator, CreditCard, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { accountService } from '@/services/accountService';
import { getApiErrorMessage } from '@/services/api';
import type { CreditAccount } from '@/types';
import { formatAccountType, formatCurrency, formatDate } from '@/utilities/formatters';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Progress } from '@/components/ui/Progress';
import { Modal } from '@/components/ui/Modal';

const accountFormSchema = z.object({
  accountType: z.enum(['credit_card', 'personal_loan', 'auto_loan', 'home_loan', 'education_loan', 'credit_line']),
  lenderName: z.string().trim().min(2, 'Lender name is required'),
  accountNickname: z.string().trim().optional(),
  creditLimit: z.coerce.number().min(0, 'Limit cannot be negative'),
  outstandingBalance: z.coerce.number().min(0, 'Balance cannot be negative'),
  monthlyEmi: z.coerce.number().min(0).optional(),
  openingDate: z.string().min(1, 'Opening date is required'),
  lastFourDigits: z.string().trim().max(4, 'Max 4 digits').optional(),
  status: z.enum(['active', 'closed']),
});

type AccountFormValues = z.infer<typeof accountFormSchema>;

export function UtilizationPage() {
  const [accounts, setAccounts] = useState<CreditAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<CreditAccount | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [simulatedBalanceInput, setSimulatedBalanceInput] = useState<string>('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema) as never,
  });

  const loadAccounts = () => {
    accountService
      .getAccounts()
      .then((res) => {
        setAccounts(res.accounts);
      })
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const revolvingAccounts = useMemo(
    () => accounts.filter((a) => a.status !== 'closed' && ['credit_card', 'credit_line'].includes(a.accountType)),
    [accounts]
  );

  const totalLimit = useMemo(
    () => revolvingAccounts.reduce((sum, a) => sum + Number(a.creditLimit || 0), 0),
    [revolvingAccounts]
  );
  const totalBalance = useMemo(
    () => revolvingAccounts.reduce((sum, a) => sum + Number(a.outstandingBalance || 0), 0),
    [revolvingAccounts]
  );
  const overallUtilization = totalLimit > 0 ? Number(((totalBalance / totalLimit) * 100).toFixed(1)) : 0;

  useEffect(() => {
    if (simulatedBalanceInput === '' && totalBalance > 0) {
      setSimulatedBalanceInput(String(Math.round(totalBalance * 0.6)));
    }
  }, [totalBalance, simulatedBalanceInput]);

  const simulatedBalance = Math.max(0, Number(simulatedBalanceInput || 0));
  const simulatedUtilization = totalLimit > 0 ? Number(((simulatedBalance / totalLimit) * 100).toFixed(1)) : 0;
  const recommended30Target = Math.floor(totalLimit * 0.3);

  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      const matchesType = typeFilter === 'all' || acc.accountType === typeFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        acc.lenderName.toLowerCase().includes(q) ||
        (acc.accountNickname || '').toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [accounts, search, typeFilter]);

  const openAddModal = () => {
    setEditingAccount(null);
    reset({
      accountType: 'credit_card',
      lenderName: '',
      accountNickname: '',
      creditLimit: 100000,
      outstandingBalance: 15000,
      monthlyEmi: 0,
      openingDate: new Date().toISOString().slice(0, 10),
      lastFourDigits: '',
      status: 'active',
    });
    setModalOpen(true);
  };

  const openEditModal = (acc: CreditAccount) => {
    setEditingAccount(acc);
    reset({
      accountType: acc.accountType,
      lenderName: acc.lenderName,
      accountNickname: acc.accountNickname || '',
      creditLimit: acc.creditLimit,
      outstandingBalance: acc.outstandingBalance,
      monthlyEmi: acc.monthlyEmi || 0,
      openingDate: new Date(acc.openingDate).toISOString().slice(0, 10),
      lastFourDigits: acc.lastFourDigits || '',
      status: acc.status,
    });
    setModalOpen(true);
  };

  const onSubmitAccount = async (values: AccountFormValues) => {
    try {
      setSubmitting(true);
      if (editingAccount) {
        const res = await accountService.updateAccount(editingAccount._id, values);
        toast.success(res.message);
      } else {
        const res = await accountService.createAccount({
          ...values,
          monthlyEmi: values.monthlyEmi || 0,
        });
        toast.success(res.message);
      }
      setModalOpen(false);
      loadAccounts();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await accountService.deleteAccount(id);
      toast.success(`Removed ${name}`);
      loadAccounts();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <AppShell>
        <DashboardSkeleton />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D3A] dark:text-white">
              Credit Utilization & Account Tracker
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage credit cards and loans, monitor per-card utilization, and simulate payoff targets.
            </p>
          </div>
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" /> Add Credit Account
          </Button>
        </div>

        {/* High Utilization Warning */}
        {overallUtilization > 30 && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/35 dark:text-rose-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-bold">High Credit Utilization Alert ({overallUtilization}%)</p>
              <p className="mt-0.5 text-xs sm:text-sm">
                Your revolving balances exceed the recommended 30% benchmark. Paying down{' '}
                <strong>{formatCurrency(Math.max(0, totalBalance - recommended30Target))}</strong> brings overall
                utilization down to 30%.
              </p>
            </div>
          </div>
        )}

        {/* Utilization Summary + Interactive Simulator */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Overall Revolving Utilization</CardTitle>
                <Badge
                  variant={overallUtilization <= 10 ? 'success' : overallUtilization <= 30 ? 'blue' : 'danger'}
                >
                  {overallUtilization <= 30 ? 'Healthy Zone' : 'Above 30% Target'}
                </Badge>
              </div>
              <CardDescription>
                Formula: (Total Revolving Balance / Total Credit Limit) × 100
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  {overallUtilization}%
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {formatCurrency(totalBalance)} / {formatCurrency(totalLimit)}
                </span>
              </div>
              <Progress
                value={Math.min(100, overallUtilization)}
                barClassName={
                  overallUtilization <= 30
                    ? 'bg-emerald-500'
                    : overallUtilization <= 50
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                }
              />
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                <div className="rounded-xl bg-emerald-50 p-2.5 dark:bg-emerald-950/30">
                  <p className="font-bold text-emerald-700 dark:text-emerald-300">0–10%</p>
                  <p className="text-slate-500 dark:text-slate-400">Optimal</p>
                </div>
                <div className="rounded-xl bg-blue-50 p-2.5 dark:bg-blue-950/30">
                  <p className="font-bold text-blue-700 dark:text-blue-300">11–30%</p>
                  <p className="text-slate-500 dark:text-slate-400">Good</p>
                </div>
                <div className="rounded-xl bg-rose-50 p-2.5 dark:bg-rose-950/30">
                  <p className="font-bold text-rose-700 dark:text-rose-300">&gt; 30%</p>
                  <p className="text-slate-500 dark:text-slate-400">High Usage</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-blue-600" />
                Interactive Target Balance Simulator
              </CardTitle>
              <CardDescription>
                Enter a target total card balance to preview how your credit utilization ratio changes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-1.5">
                  <Label htmlFor="simBalance">Target Total Revolving Balance (₹)</Label>
                  <Input
                    id="simBalance"
                    type="number"
                    min={0}
                    value={simulatedBalanceInput}
                    onChange={(e) => setSimulatedBalanceInput(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSimulatedBalanceInput(String(Math.floor(totalLimit * 0.1)))}
                  >
                    Try 10%
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSimulatedBalanceInput(String(Math.floor(totalLimit * 0.3)))}
                  >
                    Try 30%
                  </Button>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Simulated Utilization:</span>
                  <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
                    {simulatedUtilization}%
                  </span>
                </div>
                <Progress
                  value={Math.min(100, simulatedUtilization)}
                  barClassName={simulatedUtilization <= 30 ? 'bg-emerald-500' : 'bg-amber-500'}
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {simulatedBalance < totalBalance
                    ? `Paying off ${formatCurrency(totalBalance - simulatedBalance)} reduces your utilization by ${(
                        overallUtilization - simulatedUtilization
                      ).toFixed(1)} percentage points.`
                    : 'Enter a lower balance than your current balance to see potential utilization improvement.'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search accounts by lender or nickname..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            className="sm:w-52"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Account Types</option>
            <option value="credit_card">Credit Cards</option>
            <option value="credit_line">Credit Lines</option>
            <option value="personal_loan">Personal Loans</option>
            <option value="auto_loan">Auto Loans</option>
            <option value="home_loan">Home Loans</option>
            <option value="education_loan">Education Loans</option>
          </Select>
        </div>

        {/* Accounts Grid */}
        {filteredAccounts.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No credit accounts found"
            description="Add your credit cards or active loans to calculate utilization, credit age, and tailored recommendations."
            action={
              <Button onClick={openAddModal}>
                <Plus className="h-4 w-4" /> Add First Account
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredAccounts.map((acc) => {
              const isRevolving = ['credit_card', 'credit_line'].includes(acc.accountType);
              const util =
                acc.creditLimit > 0 ? Number(((acc.outstandingBalance / acc.creditLimit) * 100).toFixed(1)) : 0;

              return (
                <Card key={acc._id} className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={isRevolving ? 'blue' : 'navy'}>
                          {formatAccountType(acc.accountType)}
                        </Badge>
                        {acc.lastFourDigits && (
                          <span className="text-xs font-mono text-slate-400">•••• {acc.lastFourDigits}</span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">{acc.lenderName}</h3>
                      {acc.accountNickname && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{acc.accountNickname}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEditModal(acc)} title="Edit account">
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(acc._id, acc.lenderName)}
                        title="Delete account"
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Outstanding Balance</p>
                      <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                        {formatCurrency(acc.outstandingBalance)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isRevolving ? 'Credit Limit' : 'Sanctioned Principal'}
                      </p>
                      <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                        {formatCurrency(acc.creditLimit)}
                      </p>
                    </div>
                  </div>

                  {isRevolving && acc.creditLimit > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-500 dark:text-slate-400">Card Utilization</span>
                        <span className={util > 30 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}>
                          {util}%
                        </span>
                      </div>
                      <Progress
                        value={Math.min(100, util)}
                        barClassName={util <= 30 ? 'bg-emerald-500' : util <= 50 ? 'bg-amber-500' : 'bg-rose-500'}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                    <span>Opened: {formatDate(acc.openingDate)}</span>
                    <span>
                      {acc.monthlyEmi > 0 ? `EMI: ${formatCurrency(acc.monthlyEmi)}/mo` : `Status: ${acc.status}`}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Add / Edit Modal */}
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingAccount ? 'Edit Credit Account' : 'Add Credit Account'}
          description="Enter summary details only—never share card numbers, CVVs, or banking passwords."
        >
          <form onSubmit={handleSubmit(onSubmitAccount)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="accountType">Account Type</Label>
                <Select id="accountType" {...register('accountType')}>
                  <option value="credit_card">Credit Card</option>
                  <option value="credit_line">Credit Line</option>
                  <option value="personal_loan">Personal Loan</option>
                  <option value="auto_loan">Auto Loan</option>
                  <option value="home_loan">Home Loan</option>
                  <option value="education_loan">Education Loan</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lenderName">Lender / Bank Name</Label>
                <Input id="lenderName" placeholder="e.g. HDFC Regalia" {...register('lenderName')} />
                {errors.lenderName && <p className="text-xs text-rose-600">{errors.lenderName.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="creditLimit">Credit Limit / Sanctioned Amount (₹)</Label>
                <Input id="creditLimit" type="number" min={0} {...register('creditLimit')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="outstandingBalance">Outstanding Balance (₹)</Label>
                <Input id="outstandingBalance" type="number" min={0} {...register('outstandingBalance')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="monthlyEmi">Monthly EMI (₹, 0 for cards)</Label>
                <Input id="monthlyEmi" type="number" min={0} {...register('monthlyEmi')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="openingDate">Opening Date</Label>
                <Input id="openingDate" type="date" {...register('openingDate')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="accountNickname">Nickname (Optional)</Label>
                <Input id="accountNickname" placeholder="Travel Card" {...register('accountNickname')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastFourDigits">Last 4 Digits (Optional)</Label>
                <Input id="lastFourDigits" maxLength={4} placeholder="4821" {...register('lastFourDigits')} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : editingAccount ? 'Save Changes' : 'Add Account'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
