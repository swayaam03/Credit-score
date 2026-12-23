import type { LabelHTMLAttributes } from 'react';
import { cn } from '@/utilities/cn';

export function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn('text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300', className)}
      {...props}
    />
  );
}
