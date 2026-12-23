import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { recommendationService } from '@/services/recommendationService';
import { getApiErrorMessage } from '@/services/api';
import type { RecommendationItem } from '@/types';
import { AppShell } from '@/components/layout/AppShell';
import { DisclaimerBanner } from '@/components/common/DisclaimerBanner';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function RecommendationsPage() {
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchRecs = () => {
    recommendationService
      .getRecommendations()
      .then((res) => setItems(res.recommendations))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRecs();
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const res = await recommendationService.refresh();
      setItems(res.recommendations);
      toast.success('Personalized recommendations refreshed!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (id: string, status: 'pending' | 'in_progress' | 'completed') => {
    try {
      const res = await recommendationService.updateStatus(id, status);
      setItems((prev) => prev.map((item) => (item._id === id ? res.recommendation : item)));
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const filtered = items.filter((item) => {
    const matchPriority = priorityFilter === 'All' || item.priority === priorityFilter;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchPriority && matchStatus;
  });

  const completedCount = items.filter((i) => i.status === 'completed').length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
              Recommendations
            </h1>
            <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
              Prioritized credit improvement actions tailored from your live accounts and payment patterns.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="success" className="px-3 py-1 text-xs">
              {completedCount} of {items.length} Completed
            </Badge>
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Re-analyze Profile
            </Button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#E8E9E8] bg-white p-1 dark:border-slate-800 dark:bg-[#151922]">
            {['All', 'High', 'Medium', 'Low'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  priorityFilter === p
                    ? 'bg-[#17191D] text-white dark:bg-white dark:text-[#17191D]'
                    : 'text-[#777D85] hover:text-[#17191D] dark:text-slate-400'
                }`}
              >
                {p === 'All' ? 'All Priorities' : p}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#E8E9E8] bg-white p-1 dark:border-slate-800 dark:bg-[#151922]">
            {[
              { val: 'all', label: 'All' },
              { val: 'pending', label: 'Pending' },
              { val: 'in_progress', label: 'In Progress' },
              { val: 'completed', label: 'Completed' },
            ].map((s) => (
              <button
                key={s.val}
                type="button"
                onClick={() => setStatusFilter(s.val)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  statusFilter === s.val
                    ? 'bg-[#4267E8] text-white'
                    : 'text-[#777D85] hover:text-[#17191D] dark:text-slate-400'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No recommendations match this filter"
            description="Try adjusting your priority or status filter, or re-analyze your profile."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((rec) => {
              const priorityVariant =
                rec.priority === 'High' ? 'danger' : rec.priority === 'Medium' ? 'warning' : 'blue';
              const priorityDot =
                rec.priority === 'High'
                  ? 'bg-[#E16B79]'
                  : rec.priority === 'Medium'
                    ? 'bg-[#E6A447]'
                    : 'bg-[#4267E8]';
              const statusVariant =
                rec.status === 'completed' ? 'success' : rec.status === 'in_progress' ? 'blue' : 'default';

              return (
                <Card
                  key={rec._id}
                  hoverable
                  className={rec.status === 'completed' ? 'opacity-85' : ''}
                >
                  <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={priorityVariant} className="gap-1.5">
                          <span className={`h-1.5 w-1.5 rounded-full ${priorityDot}`} />
                          {rec.priority} Priority
                        </Badge>
                        <Badge variant={statusVariant} className="capitalize">
                          {rec.status.replace('_', ' ')}
                        </Badge>
                        <Badge variant="default" className="capitalize">
                          {rec.category.replace('_', ' ')}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{rec.title}</CardTitle>
                      <p className="text-sm text-[#777D85] dark:text-slate-300">{rec.description}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {rec.status !== 'in_progress' && rec.status !== 'completed' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(rec._id, 'in_progress')}
                        >
                          <Clock className="h-3.5 w-3.5" /> Start Action
                        </Button>
                      )}
                      {rec.status !== 'completed' ? (
                        <Button size="sm" variant="navy" onClick={() => handleStatusChange(rec._id, 'completed')}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(rec._id, 'pending')}
                        >
                          Reopen
                        </Button>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8]">
                          Problem Identified
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#17191D] dark:text-slate-200">
                          {rec.problemIdentified}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#DCE5FB] bg-[#E5EDFF]/55 p-3.5 dark:border-[#4267E8]/30 dark:bg-[#4267E8]/10">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3254CE] dark:text-blue-400">
                          Suggested Action
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#17191D] dark:text-slate-200">
                          {rec.recommendedAction}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8]">
                          Explanation
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#5B6068] dark:text-slate-300">
                          {rec.whyItMatters}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#CBEAD8] bg-[#E1F3E9]/60 p-3.5 dark:border-[#29A66F]/30 dark:bg-[#29A66F]/10">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1E8657] dark:text-[#6EE0AA]">
                          Expected Benefit
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#17191D] dark:text-slate-200">
                          {rec.expectedBenefit}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <DisclaimerBanner text="Recommendations highlight healthy credit behaviors based on your inputs. No specific point increase or guaranteed score outcome is promised." />
      </div>
    </AppShell>
  );
}
