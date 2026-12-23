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
import { Progress } from '@/components/ui/Progress';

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
                Credit Reports
              </h1>
              <Badge variant="blue">Educational Report</Badge>
            </div>
            <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
              Generated {formatDate(reportMetadata.generatedAt)} for {user.name}
            </p>
          </div>
          <Button variant="navy" onClick={handleDownloadPdf} disabled={downloading}>
            <Download className="h-4 w-4" />
            {downloading ? 'Generating PDF...' : 'Download Report'}
          </Button>
        </div>

        {/* Credit Score Overview & Utilization Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#4267E8]" />
              Credit Score Overview & Key Metrics
            </CardTitle>
            <CardDescription>
              Consolidated view of your simulated score, revolving utilization, and recent inquiries
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs text-[#777D85]">Simulated Credit Score</p>
                <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#4267E8]">
                  {profile.currentScore} <span className="text-xs font-semibold text-[#9BA1A8]">/ 900</span>
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#17191D] dark:text-slate-300">
                  {profile.scoreCategory}
                </p>
              </div>

              <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs text-[#777D85]">Credit Utilization</p>
                <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#17191D] dark:text-white">
                  {metrics.utilizationRate}%
                </p>
                <Progress
                  value={Math.min(100, metrics.utilizationRate)}
                  barClassName={metrics.utilizationRate <= 30 ? 'bg-[#29A66F]' : 'bg-[#E16B79]'}
                  className="mt-2 h-1.5"
                />
              </div>

              <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs text-[#777D85]">Credit Inquiries (12m)</p>
                <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#17191D] dark:text-white">
                  {profile.recentInquiries}
                </p>
                <p className="mt-0.5 text-xs text-[#777D85]">On-time rate: {metrics.onTimeRate}%</p>
              </div>

              <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs text-[#777D85]">Applicant Profile</p>
                <p className="mt-1 text-sm font-bold text-[#17191D] dark:text-white">{user.name}</p>
                <p className="mt-0.5 text-xs text-[#777D85] tabular-nums">
                  {formatEmploymentType(user.employmentType)} · {formatCurrency(user.monthlyIncome)}/mo
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Factor Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Credit Health Factor Assessment</CardTitle>
            <CardDescription>Detailed diagnostic across all five scoring dimensions</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {factors.map((f) => (
              <div
                key={f.key}
                className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA]/70 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-900/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#17191D] dark:text-white">{f.label}</span>
                  <Badge variant={f.impact === 'Helping' ? 'success' : f.impact === 'Neutral' ? 'warning' : 'danger'}>
                    {f.status}
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-[#4267E8] tabular-nums">{f.metricDisplay}</p>
                <p className="text-xs text-[#777D85] dark:text-slate-400 leading-relaxed">{f.explanation}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Account Breakdown */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Credit Account Breakdown ({accounts.length})</CardTitle>
              <CardDescription>Cards, credit lines, and installment accounts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {accounts.length === 0 ? (
                <p className="text-sm text-[#777D85]">No credit accounts recorded.</p>
              ) : (
                accounts.map((acc) => (
                  <div
                    key={acc._id}
                    className="flex items-center justify-between rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA]/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#17191D] dark:text-white">{acc.lenderName}</p>
                      <p className="text-xs text-[#777D85]">
                        {formatAccountType(acc.accountType)} · Opened {formatDate(acc.openingDate)}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-bold text-[#17191D] dark:text-white">
                        {formatCurrency(acc.outstandingBalance)}
                      </p>
                      <p className="text-xs text-[#777D85]">Limit: {formatCurrency(acc.creditLimit)}</p>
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
            <CardContent className="space-y-2.5">
              {activeLoans.length === 0 ? (
                <p className="text-sm text-[#777D85]">No active loans recorded.</p>
              ) : (
                activeLoans.map((loan) => (
                  <div
                    key={loan._id}
                    className="flex items-center justify-between rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA]/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#17191D] dark:text-white">{loan.lenderName}</p>
                      <p className="text-xs text-[#777D85]">{formatAccountType(loan.accountType)}</p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-bold text-[#17191D] dark:text-white">
                        {formatCurrency(loan.outstandingBalance)}
                      </p>
                      <p className="text-xs text-[#777D85]">EMI: {formatCurrency(loan.monthlyEmi)}/mo</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Payment History Table */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Payment History ({payments.length})</CardTitle>
            <CardDescription>Recorded paid, upcoming, due-soon, and overdue entries</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-y border-[#EFEFEF] bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8] dark:border-slate-800 dark:bg-slate-900/40">
                    <th className="py-3 pl-6 pr-4">Payment</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 pl-4 pr-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFEF] dark:divide-slate-800">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-[#FAFAFA] dark:hover:bg-slate-800/30">
                      <td className="py-3.5 pl-6 pr-4 font-medium text-[#17191D] dark:text-white">{p.title}</td>
                      <td className="py-3.5 px-4 text-xs text-[#777D85] tabular-nums">{formatDate(p.dueDate)}</td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums text-[#17191D] dark:text-white">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3.5 pl-4 pr-6">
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

        <DisclaimerBanner text={reportMetadata.disclaimer} />
      </div>
    </AppShell>
  );
}
