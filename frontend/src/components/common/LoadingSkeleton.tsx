import { Skeleton } from '@/components/ui/Skeleton';

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-10 w-64 rounded-2xl" />
        <Skeleton className="h-10 w-80 rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Skeleton className="h-[370px] rounded-[22px] lg:col-span-8" />
        <div className="space-y-5 lg:col-span-4">
          <Skeleton className="h-[175px] rounded-[22px]" />
          <Skeleton className="h-[175px] rounded-[22px]" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-[22px] lg:col-span-7" />
        <Skeleton className="h-72 rounded-[22px] lg:col-span-5" />
      </div>
    </div>
  );
}
