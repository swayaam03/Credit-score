import { useId } from 'react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface ScoreGaugeProps {
  score: number;
  previousScore: number;
  category: string;
  lastUpdated?: string;
}

export function ScoreGauge({ score, previousScore, category, lastUpdated }: ScoreGaugeProps) {
  const gradId = useId();
  const clamped = Math.min(900, Math.max(300, score));
  const pct = (clamped - 300) / 600;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.78;
  const totalArc = circumference * arcFraction;
  const filledArc = totalArc * pct;

  const delta = clamped - previousScore;

  const gradientStops =
    clamped >= 750
      ? { start: '#4267E8', mid: '#29A66F', end: '#52C994' }
      : clamped >= 680
        ? { start: '#4267E8', mid: '#6483F0', end: '#29A66F' }
        : clamped >= 600
          ? { start: '#4267E8', mid: '#E6A447', end: '#F4B966' }
          : { start: '#E6A447', mid: '#E16B79', end: '#EC8692' };

  const badgeVariant =
    clamped >= 750
      ? 'success'
      : clamped >= 650
        ? 'blue'
        : clamped >= 580
          ? 'warning'
          : 'danger';

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex h-52 w-56 items-center justify-center">
        <svg className="h-52 w-52 -rotate-[230deg]" viewBox="0 0 200 200">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gradientStops.start} />
              <stop offset="55%" stopColor={gradientStops.mid} />
              <stop offset="100%" stopColor={gradientStops.end} />
            </linearGradient>
          </defs>
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${totalArc} ${circumference}`}
            className="text-[#F0F1F0] dark:text-slate-800"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${filledArc} ${circumference}`}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className="text-[11px] font-medium text-[#777D85] dark:text-slate-400">
            Score out of 900
          </span>
          <div className="mt-0.5 flex items-baseline gap-1">
            <span className="font-display text-[44px] leading-none font-extrabold tracking-tight tabular-nums text-[#17191D] dark:text-white">
              {clamped}
            </span>
            <span className="text-xs font-semibold text-[#9BA1A8]">/900</span>
          </div>
          <Badge variant={badgeVariant} className="mt-2.5 px-3 py-0.5 text-xs">
            {category}
          </Badge>
        </div>
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
        <span className="text-[#777D85] dark:text-slate-400">
          Previous:{' '}
          <strong className="font-semibold tabular-nums text-[#17191D] dark:text-slate-200">
            {previousScore}
          </strong>
        </span>
        <span className="h-3 w-px bg-[#E8E9E8] dark:bg-slate-700" />
        <span
          className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
            delta > 0
              ? 'text-[#29A66F]'
              : delta < 0
                ? 'text-[#E16B79]'
                : 'text-[#777D85]'
          }`}
        >
          {delta > 0 ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : delta < 0 ? (
            <TrendingDown className="h-3.5 w-3.5" />
          ) : (
            <Minus className="h-3.5 w-3.5" />
          )}
          {delta > 0 ? `+${delta} pts` : delta < 0 ? `${delta} pts` : 'No change'}
        </span>
        {lastUpdated && (
          <>
            <span className="h-3 w-px bg-[#E8E9E8] dark:bg-slate-700" />
            <span className="text-[#777D85] dark:text-slate-400">Updated {lastUpdated}</span>
          </>
        )}
      </div>
    </div>
  );
}
