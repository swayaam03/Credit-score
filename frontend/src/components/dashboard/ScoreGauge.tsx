import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface ScoreGaugeProps {
  score: number;
  previousScore: number;
  category: string;
}

export function ScoreGauge({ score, previousScore, category }: ScoreGaugeProps) {
  const clamped = Math.min(900, Math.max(300, score));
  const pct = (clamped - 300) / 600;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75; // 270-degree sweep
  const totalArc = circumference * arcFraction;
  const filledArc = totalArc * pct;

  const delta = clamped - previousScore;
  const strokeColor =
    clamped >= 750
      ? '#10b981'
      : clamped >= 700
        ? '#2563eb'
        : clamped >= 650
          ? '#3b82f6'
          : clamped >= 580
            ? '#f59e0b'
            : '#ef4444';

  const badgeVariant =
    clamped >= 750
      ? 'success'
      : clamped >= 650
        ? 'blue'
        : clamped >= 580
          ? 'warning'
          : 'danger';

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative flex items-center justify-center w-52 h-48">
        <svg className="w-52 h-52 -rotate-[225deg]" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="15"
            strokeLinecap="round"
            strokeDasharray={`${totalArc} ${circumference}`}
            className="text-slate-100 dark:text-slate-800"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="15"
            strokeLinecap="round"
            strokeDasharray={`${filledArc} ${circumference}`}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Simulated Score
          </span>
          <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5">
            {clamped}
          </span>
          <span className="text-xs text-slate-400">300 – 900 Scale</span>
          <Badge variant={badgeVariant} className="mt-2">
            {category}
          </Badge>
        </div>
      </div>

      <div className="mt-1 flex items-center gap-4 text-xs sm:text-sm">
        <div className="text-slate-500 dark:text-slate-400">
          Previous: <span className="font-semibold text-slate-800 dark:text-slate-200">{previousScore}</span>
        </div>
        <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
        <div
          className={`flex items-center gap-1 font-semibold ${
            delta > 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : delta < 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-500'
          }`}
        >
          {delta > 0 ? (
            <TrendingUp className="h-4 w-4" />
          ) : delta < 0 ? (
            <TrendingDown className="h-4 w-4" />
          ) : (
            <Minus className="h-4 w-4" />
          )}
          <span>{delta > 0 ? `+${delta} pts` : delta < 0 ? `${delta} pts` : 'No change'}</span>
        </div>
      </div>
    </div>
  );
}
