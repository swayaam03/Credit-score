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
        'flex items-center gap-2.5 rounded-2xl border border-[#DCE5FB] bg-[#E5EDFF]/55 px-4 py-2.5 text-xs text-[#2B4394] dark:border-[#4267E8]/30 dark:bg-[#4267E8]/10 dark:text-blue-200',
        className
      )}
    >
      <Info className="h-4 w-4 shrink-0 text-[#4267E8] dark:text-blue-400" />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}
