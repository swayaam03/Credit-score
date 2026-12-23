import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lightbulb } from 'lucide-react';
import type { DashboardResponse } from '@/types';
import { formatCurrency } from '@/utilities/formatters';

interface FinancialInsightsCardProps {
  data: DashboardResponse;
}

export function FinancialInsightsCard({ data }: FinancialInsightsCardProps) {
  const { scoreOverview, financialOverview, recommendations, healthSummary } = data;
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = useMemo(() => {
    const paymentFactor = healthSummary?.paymentHistory;
    const topRec = recommendations.find((r) => r.status !== 'completed') || recommendations[0];
    const delta = scoreOverview.delta;

    return [
      {
        metric: delta >= 0 ? `+${delta} pts` : `${delta} pts`,
        headline:
          financialOverview.utilizationRate <= 30
            ? 'Your credit health is improving'
            : delta > 0
              ? 'Your score momentum is positive'
              : 'Utilization is your biggest lever',
        body:
          financialOverview.utilizationRate <= 30
            ? `Your revolving utilization is healthy at ${financialOverview.utilizationRate}%. Maintaining this discipline helps strengthen your credit profile.`
            : `Your credit utilization is currently ${financialOverview.utilizationRate}% (${formatCurrency(financialOverview.totalRevolvingBalance)} used). Lowering it toward 30% strengthens your credit profile.`,
        cta: 'View insights',
        to: '/analysis',
      },
      {
        metric: paymentFactor ? paymentFactor.metricDisplay : `${financialOverview.overdueCount} overdue`,
        headline:
          financialOverview.overdueCount === 0
            ? 'On-time repayment discipline'
            : `${financialOverview.overdueCount} overdue item needs action`,
        body:
          financialOverview.overdueCount === 0
            ? `You have zero overdue payments right now, keeping your highest-weighted credit health factor on track.`
            : `Clearing overdue bills (${formatCurrency(financialOverview.upcomingPaymentAmount)} upcoming total) protects your Payment History factor.`,
        cta: 'Review payments',
        to: '/payments',
      },
      {
        metric: `${recommendations.filter((r) => r.status === 'completed').length}/${recommendations.length}`,
        headline: topRec ? topRec.title : 'Action plan ready',
        body: topRec
          ? topRec.expectedBenefit
          : 'Review personalized recommendations generated from your active accounts and payment behavior.',
        cta: 'Open action plan',
        to: '/recommendations',
      },
    ];
  }, [scoreOverview.delta, financialOverview, healthSummary, recommendations]);

  const active = slides[slideIdx % slides.length];

  return (
    <div className="insights-gradient-card relative overflow-hidden rounded-[22px] p-6 text-white shadow-lg flex flex-col justify-between min-h-[250px]">
      {/* Subtle geometric corner accent matching reference */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-[28px] border-[10px] border-white/25 rotate-12" />
      <div className="pointer-events-none absolute right-6 top-10 h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-xs rotate-12" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
          <Lightbulb className="h-3.5 w-3.5" />
          Insights
        </span>
        <span className="text-[11px] font-medium text-white/80">
          {slideIdx + 1} / {slides.length}
        </span>
      </div>

      <div className="relative z-10 my-4 space-y-1.5">
        <p className="font-display text-4xl font-extrabold tracking-tight tabular-nums">
          {active.metric}
        </p>
        <h3 className="text-base font-bold leading-snug text-white">
          {active.headline}
        </h3>
        <p className="text-xs leading-relaxed text-white/88 line-clamp-3">
          {active.body}
        </p>
      </div>

      <div className="relative z-10 space-y-3">
        <Link
          to={active.to}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline"
        >
          {active.cta} <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        {/* Bottom Interactive Slide Bars matching reference */}
        <div className="grid grid-cols-3 gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.headline}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Show insight ${idx + 1}`}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                idx === slideIdx ? 'bg-white' : 'bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
