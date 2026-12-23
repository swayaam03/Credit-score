import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Sparkles, Send } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardResponse } from '@/types';
import { formatCurrency, formatDate } from '@/utilities/formatters';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ScoreGauge } from '@/components/dashboard/ScoreGauge';

interface CreditScoreHeroCardProps {
  data: DashboardResponse;
  dateRange: '3m' | '6m' | '12m';
  comparisonMode: 'previous' | 'baseline' | 'quarter';
  frequency: 'monthly' | 'quarterly';
}

const SUGGESTIONS = [
  'How can I improve my credit score?',
  'Why is my credit utilization high?',
  'What should I pay first?',
  'Analyze my credit health.',
];

interface AssistantReply {
  question: string;
  headline: string;
  summary: string;
  bullets: string[];
  ctaLabel: string;
  ctaTo: string;
}

export function CreditScoreHeroCard({
  data,
  dateRange,
  comparisonMode,
  frequency,
}: CreditScoreHeroCardProps) {
  const { scoreOverview, financialOverview, healthSummary, payments, recommendations } = data;
  const [query, setQuery] = useState('');
  const [activeReply, setActiveReply] = useState<AssistantReply | null>(null);

  const filteredHistory = useMemo(() => {
    const raw = scoreOverview.scoreHistory || [];
    if (raw.length === 0) return [];
    let sliced = raw;
    if (dateRange === '3m') sliced = raw.slice(-3);
    else if (dateRange === '6m') sliced = raw.slice(-6);

    if (frequency === 'quarterly' && sliced.length > 2) {
      return sliced.filter((_, idx) => idx === 0 || idx === sliced.length - 1 || idx % 2 === 1);
    }
    return sliced;
  }, [scoreOverview.scoreHistory, dateRange, frequency]);

  const comparisonScore = useMemo(() => {
    const hist = scoreOverview.scoreHistory || [];
    if (comparisonMode === 'baseline' && hist.length > 0) return hist[0].score;
    if (comparisonMode === 'quarter' && hist.length >= 3) return hist[Math.max(0, hist.length - 3)].score;
    return scoreOverview.previousScore;
  }, [comparisonMode, scoreOverview.previousScore, scoreOverview.scoreHistory]);

  const lastUpdated = useMemo(() => {
    const hist = scoreOverview.scoreHistory || [];
    const latest = hist[hist.length - 1];
    return latest?.recordedAt ? formatDate(latest.recordedAt) : 'Today';
  }, [scoreOverview.scoreHistory]);

  const buildReply = (inputQuestion: string): AssistantReply => {
    const q = inputQuestion.toLowerCase();
    const factors = Object.values(healthSummary || {});
    const hurting = factors.filter((f) => f.impact === 'Hurting');
    const helping = factors.filter((f) => f.impact === 'Helping');
    const overdue = payments.filter((p) => p.effectiveStatus === 'overdue');
    const dueSoon = payments.filter((p) => p.effectiveStatus === 'due_soon');
    const topRec = recommendations.find((r) => r.status !== 'completed') || recommendations[0];

    if (q.includes('utilization') || q.includes('usage') || q.includes('card')) {
      const target30 = Math.floor(financialOverview.totalCreditLimit * 0.3);
      const paydownNeeded = Math.max(0, financialOverview.totalRevolvingBalance - target30);
      return {
        question: inputQuestion,
        headline: `Your revolving utilization is ${financialOverview.utilizationRate}%`,
        summary:
          financialOverview.utilizationRate > 30
            ? `You are using ${formatCurrency(financialOverview.totalRevolvingBalance)} of your ${formatCurrency(financialOverview.totalCreditLimit)} revolving limit—above the 30% benchmark.`
            : `Your revolving usage (${formatCurrency(financialOverview.totalRevolvingBalance)} of ${formatCurrency(financialOverview.totalCreditLimit)}) is within the healthy ≤30% range.`,
        bullets: [
          paydownNeeded > 0
            ? `Paying down ${formatCurrency(paydownNeeded)} brings overall utilization down to 30%.`
            : 'Keeping card balances under 10% before statement generation supports top utilization health.',
          `Active accounts tracked: ${financialOverview.activeAccountsCount} (${formatCurrency(financialOverview.totalOutstandingDebt)} total debt).`,
        ],
        ctaLabel: 'Open Utilization Simulator',
        ctaTo: '/utilization',
      };
    }

    if (q.includes('pay first') || q.includes('payment') || q.includes('due') || q.includes('emi')) {
      const priorityPay = overdue[0] || dueSoon[0] || payments.find((p) => p.effectiveStatus !== 'paid');
      return {
        question: inputQuestion,
        headline: priorityPay
          ? `Prioritize: ${priorityPay.title}`
          : 'All tracked payments are currently up to date',
        summary: priorityPay
          ? `${formatCurrency(priorityPay.amount)} is ${priorityPay.effectiveStatus.replace('_', ' ')} (due ${formatDate(priorityPay.dueDate)}). Clearing overdue or due-soon items protects your Payment History weight.`
          : `You have ${financialOverview.overdueCount} overdue and ${financialOverview.dueSoonCount} due-soon payments.`,
        bullets: [
          `Total upcoming payment obligations: ${formatCurrency(financialOverview.upcomingPaymentAmount)}.`,
          `Monthly EMI obligations stand at ${formatCurrency(financialOverview.monthlyEmiObligations)} (${financialOverview.emiToIncomeRatio}% of income).`,
        ],
        ctaLabel: 'Manage Payments',
        ctaTo: '/payments',
      };
    }

    if (q.includes('analyze') || q.includes('health') || q.includes('factor')) {
      return {
        question: inputQuestion,
        headline: `Score ${scoreOverview.currentScore} / 900 (${scoreOverview.scoreCategory})`,
        summary: `${helping.length} of 5 credit factors are helping your profile, while ${hurting.length} need attention.`,
        bullets: factors.slice(0, 3).map((f) => `${f.label}: ${f.metricDisplay} (${f.status} · ${f.weight}% weight)`),
        ctaLabel: 'View Full Credit Health Analysis',
        ctaTo: '/analysis',
      };
    }

    // Default: How can I improve my credit score?
    return {
      question: inputQuestion,
      headline: topRec ? topRec.title : 'Focus on Utilization & On-Time Payments',
      summary: topRec
        ? `${topRec.problemIdentified} ${topRec.recommendedAction}`
        : `Maintaining <30% utilization and 100% on-time payments are the strongest levers for your ${scoreOverview.currentScore} profile.`,
      bullets: [
        overdue.length > 0
          ? `Clear ${overdue.length} overdue payment(s) first to stop negative payment-history drag.`
          : 'Zero overdue bills right now—keep autopay reminders active.',
        financialOverview.utilizationRate > 30
          ? `Lower revolving utilization from ${financialOverview.utilizationRate}% toward 30% or below.`
          : `Utilization is healthy at ${financialOverview.utilizationRate}%; maintain low statement balances.`,
      ],
      ctaLabel: 'View Action Plan',
      ctaTo: '/recommendations',
    };
  };

  const handleAsk = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setQuery(clean);
    setActiveReply(buildReply(clean));
  };

  return (
    <Card className="flex flex-col justify-between overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle>Credit Score Overview</CardTitle>
            <Badge variant="blue">Simulated 300–900</Badge>
          </div>
          <CardDescription>
            Primary score indicator and smooth historical trajectory
          </CardDescription>
        </div>
        <Link
          to="/analysis"
          className="inline-flex items-center gap-1 rounded-full border border-[#E8E9E8] bg-[#FAFAFA] px-3 py-1 text-xs font-semibold text-[#17191D] transition hover:bg-[#F1F2F1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          Factor Breakdown <ArrowUpRight className="h-3.5 w-3.5 text-[#777D85]" />
        </Link>
      </CardHeader>

      <CardContent className="space-y-5 pt-2">
        {/* Gauge + Historical Curve Split */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
          <div className="md:col-span-5 flex flex-col items-center justify-center rounded-[18px] bg-[#FAFAFA] py-4 px-3 border border-[#EFEFEF] dark:bg-slate-900/50 dark:border-slate-800">
            <ScoreGauge
              score={scoreOverview.currentScore}
              previousScore={comparisonScore}
              category={scoreOverview.scoreCategory}
              lastUpdated={lastUpdated}
            />
          </div>

          <div className="md:col-span-7 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between px-1">
              <div>
                <p className="text-xs font-medium text-[#777D85] dark:text-slate-400">Score Trajectory</p>
                <p className="text-sm font-semibold text-[#17191D] dark:text-white">
                  {filteredHistory.length} recorded checkpoints
                </p>
              </div>
              <Link
                to="/progress"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4267E8] hover:underline"
              >
                Full Journey <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredHistory} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cbScoreGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4267E8" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#4267E8" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: '#777D85' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['dataMin - 25', 'dataMax + 20']}
                    tick={{ fontSize: 11, fill: '#9BA1A8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #E8E9E8',
                      boxShadow: '0 8px 24px -8px rgba(23,25,29,0.12)',
                      fontSize: '12px',
                      backgroundColor: '#FFFFFF',
                      color: '#17191D',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Simulated Score"
                    stroke="#4267E8"
                    strokeWidth={2.75}
                    fill="url(#cbScoreGradient)"
                    dot={{ r: 3.5, fill: '#4267E8', strokeWidth: 2, stroke: '#FFFFFF' }}
                    activeDot={{ r: 5.5, fill: '#4267E8', strokeWidth: 2, stroke: '#FFFFFF' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* AI Credit Improvement Assistant Dock (Reference-inspired conversational surface) */}
        <div className="rounded-[18px] border border-[#DCE5FB] bg-gradient-to-r from-[#F4F7FF] via-[#F7F9FF] to-[#EEF3FF] p-3.5 sm:p-4 dark:border-[#4267E8]/30 dark:from-[#4267E8]/15 dark:to-[#151922]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4267E8] text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <span className="text-xs sm:text-[13px] font-semibold text-[#17191D] dark:text-white">
                What would you like to improve today?
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#777D85] dark:text-slate-400">
              Grounded in your live CreditBoost profile
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(query);
            }}
            className="flex items-center gap-2 rounded-2xl border border-[#E2E7F5] bg-white px-3.5 py-2 shadow-2xs focus-within:border-[#4267E8] dark:border-slate-700 dark:bg-[#151922]"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about your score, utilization, or next payment priority..."
              className="w-full bg-transparent text-xs sm:text-sm text-[#17191D] placeholder:text-[#9BA1A8] focus:outline-none dark:text-white"
            />
            <button
              type="submit"
              aria-label="Ask credit assistant"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#17191D] text-white transition hover:bg-[#4267E8] dark:bg-white dark:text-[#17191D] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleAsk(s)}
                className="rounded-full border border-[#DCE5FB] bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#4267E8] transition hover:bg-[#E5EDFF] dark:border-slate-700 dark:bg-slate-800/80 dark:text-blue-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>

          {activeReply && (
            <div className="mt-3 rounded-2xl border border-[#E8E9E8] bg-white p-3.5 shadow-xs dark:border-slate-700 dark:bg-[#151922] animate-page-in">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4267E8]">
                    Profile Insight
                  </p>
                  <h4 className="mt-0.5 text-sm font-bold text-[#17191D] dark:text-white">
                    {activeReply.headline}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReply(null)}
                  className="text-[11px] font-medium text-[#777D85] hover:text-[#17191D] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              <p className="mt-1 text-xs text-[#5B6068] dark:text-slate-300 leading-relaxed">
                {activeReply.summary}
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[#777D85] dark:text-slate-400">
                {activeReply.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-1.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4267E8]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2.5 flex justify-end">
                <Link
                  to={activeReply.ctaTo}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4267E8] hover:underline"
                >
                  {activeReply.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
