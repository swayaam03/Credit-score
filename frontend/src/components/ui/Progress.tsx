import { cn } from '@/utilities/cn';

interface ProgressProps {
  value: number;
  className?: string;
  barClassName?: string;
}

export function Progress({ value, className, barClassName }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-[#EFEFEF] dark:bg-slate-800', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-500 bg-[#4267E8]', barClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
