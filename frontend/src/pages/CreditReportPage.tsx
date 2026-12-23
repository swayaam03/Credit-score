import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { reportService } from '@/services/reportService';
import { getApiErrorMessage } from '@/services/api';
import type { CreditAccount, CreditFactor, PaymentItem, User } from '@/types';
import { formatAccountType, formatCurrency, formatDate, formatEmploymentType } from '@/utilities/formatters';
import { AppShell } from '@/components/layout/AppShell';
import { DisclaimerBanner } from '@/components/common/DisclaimerBanner';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface ReportPayload {
  reportMetadata: {
    generatedAt: string;
    reportType: string;
    disclaimer: string;
  };
  user: User;
  profile: {
    currentScore: number;
    previousScore: number;
    scoreCategory: string;
    recentInquiries: number;
    creditFactors: Record<string, CreditFactor>;
  };
  metrics: {
    totalOutstandingDebt: number;
    totalCreditLimit: number;
    utilizationRate: number;
    totalMonthlyEmi: number;
    onTimeRate: number;
    activeAccountsCount: number;
  };
  accounts: CreditAccount[];
  payments: PaymentItem[];
}

export function CreditReportPage() {
  const [report, setReport] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    reportService
      .getReportData()
      .then((res) => setReport(res))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      await reportService.downloadPdf();
      toast.success('Educational PDF credit report downloaded!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <DashboardSkeleton />
      </AppShell>
    );
  }

  if (!report) return null;

  const { user, profile, metrics, accounts, payments, reportMetadata } = report;
  const activeLoans = accounts.filter((a) => !['credit_card', 'credit_line'].includes(a.accountType));
  const factors = Object.values(profile.creditFactors || {});

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D3A] dark:text-white">
                Educational Credit Health Report
              </h1>
              <Badge variant="blue">Application-Generated</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Generated {formatDate(reportMetadata.generatedAt)} for {user.name}
            </p>
          </div>
          <Button onClick={handleDownloadPdf} disabled={downloading}>
            <Download className="h-4 w-4" />
            {downloading ? 'Generating PDF...' : 'Download Sample PDF Report'}
          </Button>
        </div>

        <DisclaimerBanner text={reportMetadata.disclaimer} />

        {/* Summary Header Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Executive Credit Health Summary
            </CardTitle>
            <CardDescription>Snapshot of simulated score, debt obligations, and inquiries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Simulated Score</p>
                <p className="mt-1 text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                  {profile.currentScore} / 900
                </p>
                <p className="text-xs text-slate-500">{profile.scoreCategory}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Total Outstanding Balances</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatCurrency(metrics.totalOutstandingDebt)}
                </p>
                <p className="text-xs text-slate-500">Utilization: {metrics.utilizationRate}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Recent Credit Inquiries</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {profile.recentInquiries}
                </p>
                <p className="text-xs text-slate-500">Last 12 months</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Applicant Details</p>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{user.name}</p>
                <p className="text-xs text-slate-500">
                  {formatEmploymentType(user.employmentType)} · {formatCurrency(user.monthlyIncome)}/mo
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credit Health Factors */}
        <Card>
          <CardHeader>
            <CardTitle>Credit Health Factor Assessment</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {factors.map((f) => (
              <div key={f.key} className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{f.label}</span>
                  <Badge variant={f.impact === 'Helping' ? 'success' : f.impact === 'Neutral' ? 'warning' : 'danger'}>
                    {f.status}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{f.metricDisplay}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{f.explanation}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Credit Accounts & Active Loans */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>All Credit Accounts ({accounts.length})</CardTitle>
              <CardDescription>Cards, credit lines, and installment accounts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {accounts.length === 0 ? (
                <p className="text-sm text-slate-500">No credit accounts recorded.</p>
              ) : (
                accounts.map((acc) => (
                  <div
                    key={acc._id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{acc.lenderName}</p>
                      <p className="text-xs text-slate-500">
                        {formatAccountType(acc.accountType)} · Opened {formatDate(acc.openingDate)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {formatCurrency(acc.outstandingBalance)}
                      </p>
                      <p className="text-xs text-slate-500">Limit: {formatCurrency(acc.creditLimit)}</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active Loans & EMI Summary ({activeLoans.length})</CardTitle>
              <CardDescription>Installment obligations and monthly EMI commitments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeLoans.length === 0 ? (
                <p className="text-sm text-slate-500">No active loans recorded.</p>
              ) : (
                activeLoans.map((loan) => (
                  <div
                    key={loan._id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{loan.lenderName}</p>
                      <p className="text-xs text-slate-500">{formatAccountType(loan.accountType)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {formatCurrency(loan.outstandingBalance)}
                      </p>
                      <p className="text-xs text-slate-500">EMI: {formatCurrency(loan.monthlyEmi)}/mo</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Payment History Table */}
        <Card>
          <CardHeader>
            <CardTitle>Tracked Payment History ({payments.length})</CardTitle>
            <CardDescription>Recorded paid, upcoming, due-soon, and overdue entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-slate-800">
                    <th className="py-2.5 pr-4">Payment</th>
                    <th className="py-2.5 pr-4">Due Date</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payments.map((p) => (
                    <tr key={p._id}>
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">{p.title}</td>
                      <td className="py-3 pr-4 text-slate-500">{formatDate(p.dueDate)}</td>
                      <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3">
                        <Badge
                          variant={
                            p.effectiveStatus === 'paid'
                              ? 'success'
                              : p.effectiveStatus === 'overdue'
                                ? 'danger'
                                : p.effectiveStatus === 'due_soon'
                                  ? 'warning'
                                  : 'blue'
                          }
                        >
                          {p.effectiveStatus.replace('_', ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
