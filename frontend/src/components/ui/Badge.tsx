import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utilities/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#F3F4F3] text-[#5B6068] border border-[#E8E9E8] dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        blue: 'bg-[#E5EDFF] text-[#3254CE] border border-[#D4E1FF] dark:bg-[#4267E8]/20 dark:text-[#9BB5FF] dark:border-[#4267E8]/30',
        success: 'bg-[#E1F3E9] text-[#1E8657] border border-[#CBEAD8] dark:bg-[#29A66F]/20 dark:text-[#6EE0AA] dark:border-[#29A66F]/30',
        warning: 'bg-[#FBE9D8] text-[#B4731E] border border-[#F5D9BC] dark:bg-[#E6A447]/20 dark:text-[#F6C87E] dark:border-[#E6A447]/30',
        danger: 'bg-[#F9E6EE] text-[#C24557] border border-[#F2CFD9] dark:bg-[#E16B79]/20 dark:text-[#F49AA5] dark:border-[#E16B79]/30',
        navy: 'bg-[#17191D] text-white border border-[#17191D] dark:bg-slate-700 dark:border-slate-600',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
