import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  CreditCard,
  Layers,
  SearchCheck,
  ShieldCheck,
} from 'lucide-react';
import type { CreditFactor } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';

interface CreditHealthCardProps {
  factors: CreditFactor[];
}

const FACTOR_ICONS: Record<string, typeof ShieldCheck> = {
  paymentHistory: ShieldCheck,
  creditUtilization: CreditCard,
  creditAge: Clock,
  creditMix: Layers,
  creditInquiries: SearchCheck,
};

export function CreditHealthCard({ factors }: CreditHealthCardProps) {
  return (
    <Card hoverable>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div>
          <CardTitle>Credit Health</CardTitle>
          <CardDescription>Five weighted factors shaping your simulated profile</CardDescription>
        </div>
        <Link
          to="/analysis"
          className="inline-flex items-center gap-1 rounded-full border border-[#E8E9E8] bg-[#FAFAFA] px-3 py-1 text-xs font-semibold text-[#17191D] transition hover:bg-[#F1F2F1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          Configure <ArrowUpRight className="h-3.5 w-3.5 text-[#777D85]" />
        </Link>
      </CardHeader>

      <CardContent className="space-y-3">
        {factors.map((factor) => {
          const Icon = FACTOR_ICONS[factor.key] || ShieldCheck;
          const isHealthy = factor.impact === 'Helping';
          const isAverage = factor.impact === 'Neutral';

          const statusLabel = isHealthy ? 'Healthy' : isAverage ? 'Average' : 'Poor';
          const badgeVariant = isHealthy ? 'success' : isAverage ? 'warning' : 'danger';
          const iconBg = isHealthy
            ? 'bg-[#E1F3E9] text-[#29A66F] dark:bg-[#29A66F]/20'
            : isAverage
              ? 'bg-[#FBE9D8] text-[#E6A447] dark:bg-[#E6A447]/20'
              : 'bg-[#F9E6EE] text-[#E16B79] dark:bg-[#E16B79]/20';
          const barColor = isHealthy ? 'bg-[#29A66F]' : isAverage ? 'bg-[#E6A447]' : 'bg-[#E16B79]';

          return (
            <div
              key={factor.key}
              className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA]/80 p-3.5 transition hover:bg-white hover:border-[#E2E4E2] dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#17191D] dark:text-white">
                        {factor.label}
                      </span>
                      <span className="text-xs font-medium text-[#777D85] tabular-nums">
                        · {factor.metricDisplay}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#777D85] dark:text-slate-400 line-clamp-1">
                      {factor.explanation}
                    </p>
                  </div>
                </div>

                <Badge variant={badgeVariant} className="shrink-0">
                  {statusLabel}
                </Badge>
              </div>

              <div className="mt-2.5 flex items-center gap-3">
                <Progress value={factor.normalizedScore} barClassName={barColor} className="h-1.5 flex-1" />
                <span className="text-[11px] font-semibold tabular-nums text-[#777D85] shrink-0">
                  {factor.normalizedScore}/100
                </span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
