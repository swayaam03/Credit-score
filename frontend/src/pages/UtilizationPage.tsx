import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, Calculator, CreditCard, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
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
  const availableCredit = Math.max(0, totalLimit - totalBalance);
  const overallUtilization = totalLimit > 0 ? Number(((totalBalance / totalLimit) * 100).toFixed(1)) : 0;

  useEffect(() => {
    if (simulatedBalanceInput === '' && totalBalance > 0) {
      setSimulatedBalanceInput(String(Math.round(totalBalance * 0.6)));
    }
  }, [totalBalance, simulatedBalanceInput]);

  const simulatedBalance = Math.max(0, Number(simulatedBalanceInput || 0));
  const simulatedUtilization = totalLimit > 0 ? Number(((simulatedBalance / totalLimit) * 100).toFixed(1)) : 0;
  const recommended30Target = Math.floor(totalLimit * 0.3);

  const donutData = [
    { name: 'Used Credit', value: Math.max(0, totalBalance), color: overallUtilization > 30 ? '#E16B79' : '#4267E8' },
    { name: 'Available Credit', value: Math.max(1, availableCredit), color: '#E1F3E9' },
  ];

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
              My Accounts & Utilization
            </h1>
            <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
              Manage credit cards and loans, monitor per-account utilization, and simulate payoff targets.
            </p>
          </div>
          <Button variant="navy" onClick={openAddModal}>
            <Plus className="h-4 w-4" /> Add Credit Account
          </Button>
        </div>

        {/* High Utilization Alert */}
        {overallUtilization > 30 && (
          <div className="flex items-start gap-3 rounded-[18px] border border-[#F2CFD9] bg-[#F9E6EE]/70 p-4 text-sm text-[#7F2432] dark:border-[#E16B79]/30 dark:bg-[#E16B79]/10 dark:text-rose-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C24557]" />
            <div>
              <p className="font-bold">High Credit Utilization Alert ({overallUtilization}%)</p>
              <p className="mt-0.5 text-xs sm:text-sm">
                Your revolving balances exceed the recommended 30% benchmark. Paying down{' '}
                <strong className="tabular-nums">{formatCurrency(Math.max(0, totalBalance - recommended30Target))}</strong>{' '}
                brings overall utilization down to 30%.
              </p>
            </div>
          </div>
        )}

        {/* Utilization Summary + Interactive Simulator */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Revolving Utilization Overview</CardTitle>
                <Badge variant={overallUtilization <= 10 ? 'success' : overallUtilization <= 30 ? 'blue' : 'danger'}>
                  {overallUtilization <= 30 ? 'Healthy Zone' : 'Above 30% Target'}
                </Badge>
              </div>
              <CardDescription>
                Formula: (Total Revolving Balance ÷ Total Credit Limit) × 100
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="font-display text-4xl font-extrabold tabular-nums text-[#17191D] dark:text-white">
                    {overallUtilization}%
                  </span>
                  <p className="mt-1 text-xs text-[#777D85] tabular-nums">
                    {formatCurrency(totalBalance)} used of {formatCurrency(totalLimit)} · Available:{' '}
                    <strong className="text-[#17191D] dark:text-slate-200">{formatCurrency(availableCredit)}</strong>
                  </p>
                </div>
                <div className="h-20 w-20 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        innerRadius={24}
                        outerRadius={36}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {donutData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F2F1] dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    overallUtilization <= 30
                      ? 'bg-stripe-green'
                      : overallUtilization <= 50
                        ? 'bg-stripe-amber'
                        : 'bg-stripe-pink'
                  }`}
                  style={{ width: `${Math.min(100, overallUtilization)}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1 text-center text-xs">
                <div className="rounded-2xl bg-[#E1F3E9]/70 p-2.5 dark:bg-[#29A66F]/15">
                  <p className="font-bold text-[#1E8657] dark:text-[#6EE0AA]">0–10%</p>
                  <p className="text-[#777D85]">Optimal</p>
                </div>
                <div className="rounded-2xl bg-[#E5EDFF]/70 p-2.5 dark:bg-[#4267E8]/15">
                  <p className="font-bold text-[#3254CE] dark:text-[#9BB5FF]">11–30%</p>
                  <p className="text-[#777D85]">Good</p>
                </div>
                <div className="rounded-2xl bg-[#F9E6EE]/70 p-2.5 dark:bg-[#E16B79]/15">
                  <p className="font-bold text-[#C24557] dark:text-[#F49AA5]">&gt; 30%</p>
                  <p className="text-[#777D85]">High Usage</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-[#4267E8]" />
                Interactive Target Balance Simulator
              </CardTitle>
              <CardDescription>
                Adjust your target total balance to compare how your credit utilization changes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-1.5">
                  <Label htmlFor="simBalance">Target Revolving Balance (₹)</Label>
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

              <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-900/50 space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#777D85]">Simulated Utilization</span>
                  <span className="font-display text-2xl font-extrabold tabular-nums text-[#4267E8]">
                    {simulatedUtilization}%
                  </span>
                </div>
                <Progress
                  value={Math.min(100, simulatedUtilization)}
                  barClassName={simulatedUtilization <= 30 ? 'bg-[#29A66F]' : 'bg-[#E6A447]'}
                />
                <p className="text-xs text-[#777D85]">
                  {simulatedBalance < totalBalance
                    ? `Paying off ${formatCurrency(totalBalance - simulatedBalance)} reduces your utilization by ${(
                        overallUtilization - simulatedUtilization
                      ).toFixed(1)} percentage points.`
                    : 'Enter a lower balance than your current total to see potential utilization improvement.'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Type Filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA1A8]" />
            <Input
              placeholder="Search accounts by lender or nickname..."
              className="pl-10 rounded-full"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select className="sm:w-52 rounded-full" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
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
                <Card key={acc._id} hoverable className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={isRevolving ? 'blue' : 'navy'}>
                          {formatAccountType(acc.accountType)}
                        </Badge>
                        {acc.lastFourDigits && (
                          <span className="text-xs font-mono text-[#9BA1A8]">•••• {acc.lastFourDigits}</span>
                        )}
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-[#17191D] dark:text-white">{acc.lenderName}</h3>
                      {acc.accountNickname && (
                        <p className="text-xs text-[#777D85]">{acc.accountNickname}</p>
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
                        <Trash2 className="h-4 w-4 text-[#E16B79]" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                      <p className="text-xs text-[#777D85]">Outstanding Balance</p>
                      <p className="mt-0.5 font-bold tabular-nums text-[#17191D] dark:text-white">
                        {formatCurrency(acc.outstandingBalance)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                      <p className="text-xs text-[#777D85]">
                        {isRevolving ? 'Credit Limit' : 'Sanctioned Principal'}
                      </p>
                      <p className="mt-0.5 font-bold tabular-nums text-[#17191D] dark:text-white">
                        {formatCurrency(acc.creditLimit)}
                      </p>
                    </div>
                  </div>

                  {isRevolving && acc.creditLimit > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#777D85]">Card Utilization</span>
                        <span className={util > 30 ? 'text-[#C24557]' : 'text-[#1E8657]'}>{util}%</span>
                      </div>
                      <Progress
                        value={Math.min(100, util)}
                        barClassName={util <= 30 ? 'bg-[#29A66F]' : util <= 50 ? 'bg-[#E6A447]' : 'bg-[#E16B79]'}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-[#777D85] border-t border-[#EFEFEF] dark:border-slate-800 pt-3">
                    <span>Opened: {formatDate(acc.openingDate)}</span>
                    <span className="tabular-nums">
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
                {errors.lenderName && <p className="text-xs text-[#E16B79]">{errors.lenderName.message}</p>}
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
              <Button type="submit" variant="navy" disabled={submitting}>
                {submitting ? 'Saving...' : editingAccount ? 'Save Changes' : 'Add Account'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
