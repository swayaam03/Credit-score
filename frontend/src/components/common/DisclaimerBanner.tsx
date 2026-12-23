import { Info } from 'lucide-react';
import { cn } from '@/utilities/cn';

interface DisclaimerBannerProps {
  text?: string;
  className?: string;
}

export function DisclaimerBanner({
  text = 'Simulated Educational Estimate: Scores, health indicators, and reports in CreditBoost are generated locally for financial education using an illustrative model—not an official CIBIL or credit bureau score.',
  className,
}: DisclaimerBannerProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-900 dark:border-blue-900/70 dark:bg-blue-950/35 dark:text-blue-200',
        className
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}
