import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] border border-dashed border-[#DADCDC] bg-white/80 px-6 py-12 text-center dark:border-slate-700 dark:bg-[#151922]/70">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5EDFF] text-[#4267E8] dark:bg-[#4267E8]/20 dark:text-blue-400">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-bold text-[#17191D] dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#777D85] dark:text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
