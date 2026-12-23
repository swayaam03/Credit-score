import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  IndianRupee,
  Percent,
  PlusCircle,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { dashboardService } from '@/services/dashboardService';
import { getApiErrorMessage } from '@/services/api';
import type { DashboardResponse } from '@/types';
import { formatCurrency, formatDate } from '@/utilities/formatters';
import { AppShell } from '@/components/layout/AppShell';
import { DisclaimerBanner } from '@/components/common/DisclaimerBanner';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { ScoreGauge } from '@/components/dashboard/ScoreGauge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService
      .getDashboard()
      .then((res) => setData(res))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell>
        <DashboardSkeleton />
      </AppShell>
    );
  }

  if (!data) {
    return (
      <AppShell>
        <p className="text-sm text-rose-600">Unable to load dashboard data. Please refresh.</p>
      </AppShell>
    );
  }

  const { user, scoreOverview, healthSummary, financialOverview, recommendations, payments, notifications } = data;
  const factors = Object.values(healthSummary || {});

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header & Quick Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1D3A] dark:text-white">
              Welcome back, {user.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Here is your simulated credit health snapshot, obligations, and top improvement actions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/utilization">
              <Button variant="outline" size="sm">
                <PlusCircle className="h-4 w-4" /> Add Credit Account
              </Button>
            </Link>
            <Link to="/payments">
              <Button variant="outline" size="sm">
                <CalendarClock className="h-4 w-4" /> Track Payments
              </Button>
            </Link>
            <Link to="/report">
              <Button variant="navy" size="sm">
                <FileText className="h-4 w-4" /> Credit Report
              </Button>
            </Link>
            <Link to="/recommendations">
              <Button size="sm">
                <Sparkles className="h-4 w-4" /> Recommendations
              </Button>
            </Link>
          </div>
        </div>

        <DisclaimerBanner text={scoreOverview.disclaimer} />

        {/* Urgent Alert Bar if Overdue or High Utilization */}
        {notifications.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="flex items-start sm:items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                <span className="font-bold">{notifications[0].title}:</span> {notifications[0].message}
              </div>
            </div>
            <Link to={notifications[0].link} className="shrink-0">
              <Button size="sm" variant="outline">
                Review Now <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        )}

        {/* A. Credit Score Overview */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Credit Score Overview</CardTitle>
                <Badge variant="blue">Simulated</Badge>
              </div>
              <CardDescription>Illustrative score on a 300–900 scale</CardDescription>
            </CardHeader>
            <CardContent>
              <ScoreGauge
                score={scoreOverview.currentScore}
                previousScore={scoreOverview.previousScore}
                category={scoreOverview.scoreCategory}
              />
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Simulated Score Trajectory</CardTitle>
                <CardDescription>Monthly illustrative trend across recorded activity</CardDescription>
              </div>
              <Link to="/progress">
                <Button variant="ghost" size="sm">
                  Full Journey <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scoreOverview.scoreHistory} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scoreArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[300, 900]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      name="Simulated Score"
                      stroke="#2563EB"
                      strokeWidth={3}
                      fill="url(#scoreArea)"
                      dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#ffffff' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* C. Financial Overview */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              label: 'Total Outstanding Debt',
              value: formatCurrency(financialOverview.totalOutstandingDebt),
              sub: `${financialOverview.activeAccountsCount} active accounts`,
              icon: Wallet,
            },
            {
              label: 'Total Revolving Limit',
              value: formatCurrency(financialOverview.totalCreditLimit),
              sub: `Used: ${formatCurrency(financialOverview.totalRevolvingBalance)}`,
              icon: CreditCard,
            },
            {
              label: 'Credit Utilization',
              value: `${financialOverview.utilizationRate}%`,
              sub: financialOverview.utilizationRate <= 30 ? 'Within 30% target' : 'Above 30% target',
              icon: Percent,
              highlight: financialOverview.utilizationRate > 30 ? 'danger' : 'success',
            },
            {
              label: 'Monthly EMI Obligations',
              value: formatCurrency(financialOverview.monthlyEmiObligations),
              sub: `${financialOverview.emiToIncomeRatio}% of monthly income`,
              icon: IndianRupee,
            },
            {
              label: 'Upcoming Due Amount',
              value: formatCurrency(financialOverview.upcomingPaymentAmount),
              sub: `${financialOverview.overdueCount} overdue · ${financialOverview.dueSoonCount} due soon`,
              icon: CalendarClock,
              highlight: financialOverview.overdueCount > 0 ? 'danger' : 'default',
            },
          ].map(({ label, value, sub, icon: Icon, highlight }) => (
            <Card key={label} className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`mt-2.5 text-xl font-extrabold tracking-tight ${
                  highlight === 'danger'
                    ? 'text-rose-600 dark:text-rose-400'
                    : highlight === 'success'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-900 dark:text-white'
                }`}
              >
                {value}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>
            </Card>
          ))}
        </div>

        {/* B. Credit Health Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Credit Health Factor Summary</CardTitle>
              <CardDescription>
                Breakdown across the five educational factors in your scoring model
              </CardDescription>
            </div>
            <Link to="/analysis">
              <Button variant="outline" size="sm">
                Deep Analysis <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
              {factors.map((factor) => {
                const badgeVar =
                  factor.impact === 'Helping' ? 'success' : factor.impact === 'Neutral' ? 'warning' : 'danger';
                const barColor =
                  factor.impact === 'Helping'
                    ? 'bg-emerald-500'
                    : factor.impact === 'Neutral'
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                return (
                  <div
                    key={factor.key}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{factor.label}</span>
                      <Badge variant={badgeVar}>{factor.impact}</Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{factor.metricDisplay}</p>
                    <Progress value={factor.normalizedScore} barClassName={barColor} />
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{factor.status}</span>
                      <span>Weight: {factor.weight}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Bottom Split: Personalized Recommendations & Upcoming Payments */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Top Personalized Recommendations</CardTitle>
                <CardDescription>Prioritized steps tailored to your current accounts</CardDescription>
              </div>
              <Link to="/recommendations">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendations.map((rec) => (
                <div
                  key={rec._id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/70 p-3.5 dark:border-slate-800"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          rec.priority === 'High' ? 'danger' : rec.priority === 'Medium' ? 'warning' : 'blue'
                        }
                      >
                        {rec.priority}
                      </Badge>
                      {rec.status === 'completed' && (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Done
                        </Badge>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{rec.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{rec.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent & Upcoming Payments</CardTitle>
                <CardDescription>Stay ahead of EMIs and statement due dates</CardDescription>
              </div>
              <Link to="/payments">
                <Button variant="ghost" size="sm">
                  Manage <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {payments.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">No payments scheduled yet.</p>
              ) : (
                payments.map((pay) => (
                  <div
                    key={pay._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-3.5 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{pay.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Due {formatDate(pay.dueDate)}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(pay.amount)}</p>
                      <Badge
                        variant={
                          pay.effectiveStatus === 'paid'
                            ? 'success'
                            : pay.effectiveStatus === 'overdue'
                              ? 'danger'
                              : pay.effectiveStatus === 'due_soon'
                                ? 'warning'
                                : 'blue'
                        }
                      >
                        {pay.effectiveStatus.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
