import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/utilities/cn';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'flex h-10 w-full rounded-xl border border-[#E8E9E8] bg-white px-3.5 py-2 text-sm text-[#17191D] focus:border-[#4267E8] focus:outline-none focus:ring-2 focus:ring-[#4267E8]/15 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#151922] dark:text-slate-100 transition-colors',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';
