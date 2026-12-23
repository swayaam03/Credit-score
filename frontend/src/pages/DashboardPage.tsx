import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { dashboardService } from '@/services/dashboardService';
import { paymentService } from '@/services/paymentService';
import { getApiErrorMessage } from '@/services/api';
import type { DashboardResponse, PaymentItem } from '@/types';
import { AppShell } from '@/components/layout/AppShell';
import { DisclaimerBanner } from '@/components/common/DisclaimerBanner';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { CreditScoreHeroCard } from '@/components/dashboard/CreditScoreHeroCard';
import { CreditUtilizationCard } from '@/components/dashboard/CreditUtilizationCard';
import { FinancialInsightsCard } from '@/components/dashboard/FinancialInsightsCard';
import { CreditHealthCard } from '@/components/dashboard/CreditHealthCard';
import { PaymentActivityCard } from '@/components/dashboard/PaymentActivityCard';
import { LowerDashboardGrid } from '@/components/dashboard/LowerDashboardGrid';

interface DashboardWidgetPrefs {
  health: boolean;
  paymentActivity: boolean;
  consistency: boolean;
  recommendations: boolean;
  upcomingPayments: boolean;
  accounts: boolean;
}

const DEFAULT_PREFS: DashboardWidgetPrefs = {
  health: true,
  paymentActivity: true,
  consistency: true,
  recommendations: true,
  upcomingPayments: true,
  accounts: true,
};

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [allPayments, setAllPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [dateRange, setDateRange] = useState<'3m' | '6m' | '12m'>('6m');
  const [comparisonMode, setComparisonMode] = useState<'previous' | 'baseline' | 'quarter'>('previous');
  const [frequency, setFrequency] = useState<'monthly' | 'quarterly'>('monthly');

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [prefs, setPrefs] = useState<DashboardWidgetPrefs>(() => {
    try {
      const saved = localStorage.getItem('creditboost_dashboard_prefs');
      return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  useEffect(() => {
    Promise.all([
      dashboardService.getDashboard(),
      paymentService.getPayments('all').catch(() => null),
    ])
      .then(([dashRes, payRes]) => {
        setData(dashRes);
        setAllPayments(payRes?.payments || dashRes.payments || []);
      })
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const updatePref = (key: keyof DashboardWidgetPrefs) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem('creditboost_dashboard_prefs', JSON.stringify(next));
      return next;
    });
  };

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
        <div className="rounded-[22px] border border-[#F2CFD9] bg-[#F9E6EE] p-6 text-sm text-[#C24557]">
          Unable to load dashboard data. Please refresh or check your connection.
        </div>
      </AppShell>
    );
  }

  const { user, scoreOverview, healthSummary, financialOverview, recommendations, accounts, notifications } = data;
  const factors = Object.values(healthSummary || {});
  const firstName = user.name.replace(/\(Demo\)/gi, '').trim().split(' ')[0] || 'there';

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header & Reference-Style Filter Toolbar */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
                Good morning, {firstName}
              </h1>
              {user.isDemo && <Badge variant="blue">Demo Profile</Badge>}
            </div>
            <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
              Here&apos;s your financial health at a glance.
            </p>
          </div>

          {/* Filter Pills Bar matching reference */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Date Range */}
            <div className="relative inline-flex items-center">
              <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#777D85]" />
              <select
                aria-label="Date range"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as '3m' | '6m' | '12m')}
                className="h-9 appearance-none rounded-full border border-[#E8E9E8] bg-white pl-8 pr-7 text-xs font-medium text-[#17191D] shadow-2xs focus:border-[#4267E8] focus:outline-none dark:border-slate-700 dark:bg-[#151922] dark:text-slate-200 cursor-pointer"
              >
                <option value="3m">Last 3 Months</option>
                <option value="6m">Last 6 Months</option>
                <option value="12m">All History</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#777D85]" />
            </div>

            <span className="hidden sm:inline text-xs font-medium text-[#9BA1A8]">compared to</span>

            {/* Period Comparison */}
            <div className="relative inline-flex items-center">
              <select
                aria-label="Comparison period"
                value={comparisonMode}
                onChange={(e) => setComparisonMode(e.target.value as 'previous' | 'baseline' | 'quarter')}
                className="h-9 appearance-none rounded-full border border-[#E8E9E8] bg-white pl-3.5 pr-7 text-xs font-medium text-[#17191D] shadow-2xs focus:border-[#4267E8] focus:outline-none dark:border-slate-700 dark:bg-[#151922] dark:text-slate-200 cursor-pointer"
              >
                <option value="previous">Previous Month</option>
                <option value="quarter">3 Months Ago</option>
                <option value="baseline">Starting Score</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#777D85]" />
            </div>

            {/* Time Filter */}
            <div className="relative inline-flex items-center">
              <select
                aria-label="Time frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as 'monthly' | 'quarterly')}
                className="h-9 appearance-none rounded-full border border-[#E8E9E8] bg-white pl-3.5 pr-7 text-xs font-medium text-[#17191D] shadow-2xs focus:border-[#4267E8] focus:outline-none dark:border-slate-700 dark:bg-[#151922] dark:text-slate-200 cursor-pointer"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#777D85]" />
            </div>

            {/* Customize Dashboard */}
            <Button
              variant="outline"
              size="sm"
              className="h-9 text-xs"
              onClick={() => setCustomizeOpen(true)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#777D85]" />
              Customize
            </Button>
          </div>
        </div>

        {/* Urgent Alert Strip (if any overdue or high utilization) */}
        {notifications.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[18px] border border-[#F5D9BC] bg-[#FBE9D8]/70 px-4 py-3 dark:border-[#E6A447]/30 dark:bg-[#E6A447]/10">
            <div className="flex items-start sm:items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#B4731E] dark:text-[#F6C87E]" />
              <div className="text-xs sm:text-[13px] text-[#5C3A0E] dark:text-amber-100">
                <span className="font-semibold">{notifications[0].title}:</span> {notifications[0].message}
              </div>
            </div>
            <Link to={notifications[0].link} className="shrink-0">
              <Button size="sm" variant="outline" className="h-8 text-xs">
                Review Now <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        )}

        {/* Primary Bento Row: 8 cols Score Hero + 4 cols Utilization & Gradient Insights */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 flex flex-col">
            <CreditScoreHeroCard
              data={data}
              dateRange={dateRange}
              comparisonMode={comparisonMode}
              frequency={frequency}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5 justify-between">
            <CreditUtilizationCard
              totalCreditLimit={financialOverview.totalCreditLimit}
              outstandingBalance={financialOverview.totalRevolvingBalance}
              utilizationRate={financialOverview.utilizationRate}
            />
            <FinancialInsightsCard data={data} />
          </div>
        </div>

        {/* Middle Analytics Row: Credit Health + Payment Activity */}
        {(prefs.health || prefs.paymentActivity) && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {prefs.health && (
              <div className={prefs.paymentActivity ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <CreditHealthCard factors={factors} />
              </div>
            )}
            {prefs.paymentActivity && (
              <div className={prefs.health ? 'lg:col-span-5' : 'lg:col-span-12'}>
                <PaymentActivityCard
                  payments={allPayments}
                  overdueCount={financialOverview.overdueCount}
                  dueSoonCount={financialOverview.dueSoonCount}
                />
              </div>
            )}
          </div>
        )}

        {/* Lower Dashboard Cards */}
        <LowerDashboardGrid
          scoreHistory={scoreOverview.scoreHistory}
          onTimeMetricDisplay={healthSummary?.paymentHistory?.metricDisplay}
          recommendations={recommendations}
          payments={allPayments}
          accounts={accounts}
          visibleWidgets={{
            consistency: prefs.consistency,
            recommendations: prefs.recommendations,
            upcomingPayments: prefs.upcomingPayments,
            accounts: prefs.accounts,
          }}
        />

        {/* Educational Transparency Notice */}
        <DisclaimerBanner text={scoreOverview.disclaimer} />

        {/* Customize Dashboard Modal */}
        <Modal
          open={customizeOpen}
          onClose={() => setCustomizeOpen(false)}
          title="Customize Dashboard"
          description="Choose which analytics modules appear on your Overview workspace."
        >
          <div className="space-y-2.5">
            {(
              [
                ['health', 'Credit Health (5 Factors)'],
                ['paymentActivity', 'Payment Activity Chart'],
                ['consistency', 'Payment Consistency'],
                ['recommendations', 'Top Recommendations'],
                ['upcomingPayments', 'Upcoming Payments'],
                ['accounts', 'Credit Accounts'],
              ] as [keyof DashboardWidgetPrefs, string][]
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-2xl border border-[#E8E9E8] bg-[#FAFAFA] px-4 py-3 cursor-pointer hover:bg-white dark:border-slate-800 dark:bg-slate-900/40"
              >
                <span className="text-sm font-medium text-[#17191D] dark:text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={prefs[key]}
                  onChange={() => updatePref(key)}
                  className="h-4 w-4 accent-[#4267E8] rounded cursor-pointer"
                />
              </label>
            ))}

            <div className="flex items-center justify-between pt-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPrefs(DEFAULT_PREFS);
                  localStorage.setItem('creditboost_dashboard_prefs', JSON.stringify(DEFAULT_PREFS));
                }}
              >
                Reset to Default
              </Button>
              <Button type="button" onClick={() => setCustomizeOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
