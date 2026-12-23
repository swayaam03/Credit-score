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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D3A] dark:text-white">
              Personalized Credit Recommendations
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Actionable steps generated directly from your utilization, payments, inquiries, and debt profile.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="success" className="px-3 py-1">
              {completedCount} / {items.length} Completed
            </Badge>
            <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Re-analyze Profile
            </Button>
          </div>
        </div>

        <DisclaimerBanner text="Recommendations highlight healthy credit behaviors based on your inputs. No specific point increase or guaranteed score outcome is promised." />

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'High', 'Medium', 'Low'].map((p) => (
              <Button
                key={p}
                size="sm"
                variant={priorityFilter === p ? 'navy' : 'outline'}
                onClick={() => setPriorityFilter(p)}
              >
                {p === 'All' ? 'All Priorities' : `${p} Priority`}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { val: 'all', label: 'All Statuses' },
              { val: 'pending', label: 'Pending' },
              { val: 'in_progress', label: 'In Progress' },
              { val: 'completed', label: 'Completed' },
            ].map((s) => (
              <Button
                key={s.val}
                size="sm"
                variant={statusFilter === s.val ? 'primary' : 'outline'}
                onClick={() => setStatusFilter(s.val)}
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No recommendations match this filter"
            description="Try selecting a different priority or status filter, or re-analyze your profile."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((rec) => {
              const priorityBadge =
                rec.priority === 'High' ? 'danger' : rec.priority === 'Medium' ? 'warning' : 'blue';
              const statusBadge =
                rec.status === 'completed' ? 'success' : rec.status === 'in_progress' ? 'blue' : 'default';

              return (
                <Card
                  key={rec._id}
                  className={rec.status === 'completed' ? 'opacity-85 border-emerald-200 dark:border-emerald-900/60' : ''}
                >
                  <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={priorityBadge}>{rec.priority} Priority</Badge>
                        <Badge variant={statusBadge}>{rec.status.replace('_', ' ')}</Badge>
                        <Badge variant="default" className="capitalize">
                          {rec.category.replace('_', ' ')}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{rec.title}</CardTitle>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{rec.description}</p>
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
                        <Button size="sm" onClick={() => handleStatusChange(rec._id, 'completed')}>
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
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 pt-1">
                      <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Problem Identified
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {rec.problemIdentified}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Why It Matters</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {rec.whyItMatters}
                        </p>
                      </div>
                      <div className="rounded-xl bg-blue-50/70 p-3.5 dark:bg-blue-950/30">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                          Recommended Action
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                          {rec.recommendedAction}
                        </p>
                      </div>
                      <div className="rounded-xl bg-emerald-50/70 p-3.5 dark:bg-emerald-950/30">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          Expected Benefit
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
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
      </div>
    </AppShell>
  );
}
