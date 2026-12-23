import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CreditCard } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import type { CreditAccount, PaymentItem, RecommendationItem, ScoreHistoryItem } from '@/types';
import { formatAccountType, formatCurrency, formatDate } from '@/utilities/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';

interface LowerDashboardGridProps {
  scoreHistory: ScoreHistoryItem[];
  onTimeMetricDisplay?: string;
  recommendations: RecommendationItem[];
  payments: PaymentItem[];
  accounts: CreditAccount[];
  visibleWidgets: {
    consistency: boolean;
    recommendations: boolean;
    upcomingPayments: boolean;
    accounts: boolean;
  };
}

export function LowerDashboardGrid({
  scoreHistory,
  onTimeMetricDisplay,
  recommendations,
  payments,
  accounts,
  visibleWidgets,
}: LowerDashboardGridProps) {
  const consistencyData = scoreHistory
    .filter((h) => typeof h.onTimeRate === 'number' || typeof h.score === 'number')
    .map((h) => ({
      month: h.month.split(' ')[0],
      rate: h.onTimeRate ?? 90,
    }));

  const latestRate =
    consistencyData.length > 0 ? consistencyData[consistencyData.length - 1].rate : 92;

  const upcomingList = payments.filter((p) => p.effectiveStatus !== 'paid').slice(0, 4);
  const displayPayments = upcomingList.length > 0 ? upcomingList : payments.slice(0, 4);

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {/* A. Payment Consistency (Retention-style compact line card) */}
      {visibleWidgets.consistency && (
        <Card hoverable>
          <CardHeader className="flex flex-row items-start justify-between pb-2">
            <div>
              <CardTitle>Payment Consistency</CardTitle>
              <CardDescription>Monthly on-time payment percentage</CardDescription>
            </div>
            <Badge variant="danger">{onTimeMetricDisplay || `${latestRate}% On-Time`}</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-3xl font-extrabold tabular-nums text-[#17191D] dark:text-white">
                {latestRate}%
              </span>
              <Link to="/progress" className="text-xs font-semibold text-[#4267E8] hover:underline">
                View milestones →
              </Link>
            </div>

            <div className="h-36 w-full">
              {consistencyData.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-2xl bg-[#FAFAFA] text-xs text-[#777D85]">
                  Consistency history builds as payments are tracked.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={consistencyData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11, fill: '#9BA1A8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => [`${val}%`, 'On-Time Rate']}
                      contentStyle={{ borderRadius: '12px', fontSize: '12px', border: '1px solid #E8E9E8' }}
                    />
                    <Line
                      type="stepAfter"
                      dataKey="rate"
                      stroke="#E16B79"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#E16B79', strokeWidth: 2, stroke: '#FFFFFF' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* B. Recommendations */}
      {visibleWidgets.recommendations && (
        <Card hoverable>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Personalized high-impact improvements</CardDescription>
            </div>
            <Link
              to="/recommendations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4267E8] hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {recommendations.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#777D85]">No recommendations right now.</p>
            ) : (
              recommendations.slice(0, 3).map((rec) => (
                <div
                  key={rec._id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA]/70 p-3 transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5">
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
                    <h4 className="truncate text-sm font-semibold text-[#17191D] dark:text-white">
                      {rec.title}
                    </h4>
                    <p className="text-xs text-[#777D85] dark:text-slate-400 line-clamp-1">
                      {rec.recommendedAction}
                    </p>
                  </div>
                  <Link
                    to="/recommendations"
                    className="shrink-0 rounded-full border border-[#E8E9E8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#17191D] hover:bg-[#F1F2F1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Act
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* C. Upcoming Payments */}
      {visibleWidgets.upcomingPayments && (
        <Card hoverable>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Upcoming Payments</CardTitle>
              <CardDescription>Bills and EMIs requiring attention</CardDescription>
            </div>
            <Link
              to="/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4267E8] hover:underline"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {displayPayments.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#777D85]">No scheduled payments found.</p>
            ) : (
              displayPayments.map((pay) => (
                <div
                  key={pay._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA]/70 p-3 transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#17191D] dark:text-white">
                      {pay.title}
                    </p>
                    <p className="text-xs text-[#777D85] dark:text-slate-400">
                      {typeof pay.accountId === 'object' && pay.accountId?.lenderName
                        ? `${pay.accountId.lenderName} · `
                        : ''}
                      Due {formatDate(pay.dueDate)}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <p className="text-sm font-bold tabular-nums text-[#17191D] dark:text-white">
                      {formatCurrency(pay.amount)}
                    </p>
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
      )}

      {/* D. Credit Accounts */}
      {visibleWidgets.accounts && (
        <Card hoverable>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Credit Accounts</CardTitle>
              <CardDescription>Active cards, loans, and per-account utilization</CardDescription>
            </div>
            <Link
              to="/utilization"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4267E8] hover:underline"
            >
              All Accounts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {accounts.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#777D85]">No credit accounts added yet.</p>
            ) : (
              accounts.slice(0, 4).map((acc) => {
                const isRevolving = ['credit_card', 'credit_line'].includes(acc.accountType);
                const util =
                  acc.creditLimit > 0 ? Math.round((acc.outstandingBalance / acc.creditLimit) * 100) : 0;

                return (
                  <div
                    key={acc._id}
                    className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA]/70 p-3 space-y-2 transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E5EDFF] text-[#4267E8] dark:bg-[#4267E8]/20">
                          <CreditCard className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#17191D] dark:text-white">
                            {acc.lenderName}
                          </p>
                          <p className="text-[11px] text-[#777D85]">
                            {formatAccountType(acc.accountType)}
                            {acc.lastFourDigits ? ` · •••• ${acc.lastFourDigits}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold tabular-nums text-[#17191D] dark:text-white">
                          {formatCurrency(acc.outstandingBalance)}
                        </p>
                        <p className="text-[11px] text-[#777D85] tabular-nums">
                          {isRevolving ? `of ${formatCurrency(acc.creditLimit)}` : `EMI ${formatCurrency(acc.monthlyEmi)}`}
                        </p>
                      </div>
                    </div>

                    {isRevolving && acc.creditLimit > 0 && (
                      <div className="flex items-center gap-2.5">
                        <Progress
                          value={Math.min(100, util)}
                          barClassName={util <= 30 ? 'bg-[#29A66F]' : util <= 50 ? 'bg-[#E6A447]' : 'bg-[#E16B79]'}
                          className="h-1.5 flex-1"
                        />
                        <span className="text-[11px] font-semibold tabular-nums text-[#777D85]">
                          {util}%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
