import type { ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utilities/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4267E8]/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-[#4267E8] text-white shadow-xs hover:bg-[#3557D2] active:scale-[0.98]',
        navy:
          'bg-[#17191D] text-white shadow-xs hover:bg-[#2A2D34] active:scale-[0.98] dark:bg-white dark:text-[#17191D] dark:hover:bg-slate-200',
        secondary:
          'bg-[#F3F4F3] text-[#17191D] hover:bg-[#E8EAE8] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
        outline:
          'border border-[#E8E9E8] bg-white text-[#17191D] shadow-2xs hover:bg-[#F8F9F8] hover:border-[#D9DBD9] dark:border-slate-700 dark:bg-[#1A1F2B] dark:text-slate-200 dark:hover:bg-slate-800',
        ghost:
          'text-[#777D85] hover:bg-[#F1F2F1] hover:text-[#17191D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
        danger:
          'bg-[#E16B79] text-white hover:bg-[#CC5866] shadow-xs',
      },
      size: {
        sm: 'h-8 px-3.5 text-xs',
        md: 'h-10 px-4.5',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
