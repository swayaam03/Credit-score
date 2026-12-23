import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock, TrendingUp } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { dashboardService } from '@/services/dashboardService';
import { getApiErrorMessage } from '@/services/api';
import type { Achievement, RecommendationItem, ScoreHistoryItem } from '@/types';
import { formatDate } from '@/utilities/formatters';
import { AppShell } from '@/components/layout/AppShell';
import { DisclaimerBanner } from '@/components/common/DisclaimerBanner';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface ProgressData {
  summary: {
    currentScore: number;
    startingScore: number;
    netChange: number;
    onTimeRate: number;
    paidPaymentsCount: number;
    overduePaymentsCount: number;
    currentUtilization: number;
    completedRecommendationsCount: number;
    totalRecommendationsCount: number;
  };
  recordedHistory: ScoreHistoryItem[];
  projectedTrajectory: ScoreHistoryItem[];
  achievements: Achievement[];
  completedRecommendations: RecommendationItem[];
  projectionDisclaimer: string;
}

export function ProgressPage() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService
      .getProgress()
      .then((res) => setData(res))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell>
        <DashboardSkeleton />
      </AppShell>
    );
  }

  if (!data) return null;

  const { summary, recordedHistory, projectedTrajectory, achievements, completedRecommendations, projectionDisclaimer } =
    data;

  const combinedChartData = [
    ...recordedHistory.map((h) => ({
      month: h.month,
      recordedScore: h.score,
      projectedScore: null as number | null,
    })),
    // Bridge last recorded point into projection line
    ...projectedTrajectory.map((p, idx) => ({
      month: p.month,
      recordedScore: idx === -1 ? summary.currentScore : (null as number | null),
      projectedScore: p.score,
    })),
  ];

  if (recordedHistory.length > 0 && projectedTrajectory.length > 0) {
    combinedChartData[recordedHistory.length - 1].projectedScore =
      recordedHistory[recordedHistory.length - 1].score;
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D3A] dark:text-white">
            Credit Progress & Milestones Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor recorded improvements over time alongside illustrative future projections.
          </p>
        </div>

        <DisclaimerBanner text={projectionDisclaimer} />

        {/* Progress KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Net Simulated Change</p>
            <p className="mt-1.5 text-2xl font-extrabold text-blue-600 dark:text-blue-400">
              {summary.netChange >= 0 ? `+${summary.netChange}` : summary.netChange} pts
            </p>
            <p className="mt-1 text-xs text-slate-500">From baseline {summary.startingScore} to {summary.currentScore}</p>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Payment Consistency</p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {summary.onTimeRate}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {summary.paidPaymentsCount} paid · {summary.overduePaymentsCount} overdue
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Current Utilization</p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              {summary.currentUtilization}%
            </p>
            <p className="mt-1 text-xs text-slate-500">Target benchmark: ≤ 30%</p>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed Actions</p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              {summary.completedRecommendationsCount} / {summary.totalRecommendationsCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Recommendations completed</p>
          </Card>
        </div>

        {/* Recorded vs Simulated Projection Chart */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Recorded History vs. Simulated Projection
                </CardTitle>
                <CardDescription>
                  Solid line = recorded CreditBoost history; dashed line = illustrative projection assuming on-time habits
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="blue">Recorded</Badge>
                <Badge variant="default">Simulated Projection</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={combinedChartData} margin={{ top: 10, right: 16, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[300, 900]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="recordedScore"
                    name="Recorded Score"
                    stroke="#2563EB"
                    strokeWidth={3}
                    connectNulls={false}
                    dot={{ r: 4, fill: '#2563EB' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="projectedScore"
                    name="Simulated Projection"
                    stroke="#94a3b8"
                    strokeWidth={2.5}
                    strokeDasharray="6 6"
                    connectNulls
                    dot={{ r: 4, fill: '#94a3b8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Achievements & Completed Recommendations */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-blue-600" /> Achievement Milestones
              </CardTitle>
              <CardDescription>Unlock milestones through consistent payments and healthy utilization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {achievements.map((ach) => (
                <div
                  key={ach.key}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 ${
                    ach.unlocked
                      ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                      : 'border-slate-200/80 bg-slate-50/60 opacity-75 dark:border-slate-800 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        ach.unlocked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {ach.unlocked ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{ach.title}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{ach.description}</p>
                    </div>
                  </div>
                  <Badge variant={ach.unlocked ? 'success' : 'default'}>
                    {ach.unlocked ? 'Unlocked' : 'Locked'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Completed Improvement Actions</CardTitle>
              <CardDescription>History of personalized recommendations you have finished</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {completedRecommendations.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  Complete recommendations from the Recommendations tab to build your improvement log.
                </p>
              ) : (
                completedRecommendations.map((rec) => (
                  <div
                    key={rec._id}
                    className="rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{rec.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Completed {rec.completedAt ? formatDate(rec.completedAt) : 'recently'}
                      </p>
                    </div>
                    <Badge variant="success">Completed</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
