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
    ...projectedTrajectory.map((p) => ({
      month: p.month,
      recordedScore: null as number | null,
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
          <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
            Progress & Milestones
          </h1>
          <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
            Monitor recorded improvements over time alongside illustrative future projections.
          </p>
        </div>

        {/* Progress KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card hoverable className="p-5">
            <p className="text-xs font-medium text-[#777D85]">Net Simulated Change</p>
            <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#4267E8]">
              {summary.netChange >= 0 ? `+${summary.netChange}` : summary.netChange} pts
            </p>
            <p className="mt-1 text-xs text-[#777D85] tabular-nums">
              From baseline {summary.startingScore} to {summary.currentScore}
            </p>
          </Card>

          <Card hoverable className="p-5">
            <p className="text-xs font-medium text-[#777D85]">Payment Consistency</p>
            <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#29A66F]">
              {summary.onTimeRate}%
            </p>
            <p className="mt-1 text-xs text-[#777D85] tabular-nums">
              {summary.paidPaymentsCount} paid · {summary.overduePaymentsCount} overdue
            </p>
          </Card>

          <Card hoverable className="p-5">
            <p className="text-xs font-medium text-[#777D85]">Current Utilization</p>
            <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#17191D] dark:text-white">
              {summary.currentUtilization}%
            </p>
            <p className="mt-1 text-xs text-[#777D85]">Target benchmark: ≤ 30%</p>
          </Card>

          <Card hoverable className="p-5">
            <p className="text-xs font-medium text-[#777D85]">Completed Actions</p>
            <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#17191D] dark:text-white">
              {summary.completedRecommendationsCount} / {summary.totalRecommendationsCount}
            </p>
            <p className="mt-1 text-xs text-[#777D85]">Recommendations completed</p>
          </Card>
        </div>

        {/* Recorded vs Simulated Projection Chart */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-[#4267E8]" />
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
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#777D85' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[300, 900]} tick={{ fontSize: 11, fill: '#9BA1A8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #E8E9E8',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="recordedScore"
                    name="Recorded Score"
                    stroke="#4267E8"
                    strokeWidth={3}
                    connectNulls={false}
                    dot={{ r: 4, fill: '#4267E8', strokeWidth: 2, stroke: '#FFFFFF' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="projectedScore"
                    name="Simulated Projection"
                    stroke="#9BA1A8"
                    strokeWidth={2.5}
                    strokeDasharray="6 6"
                    connectNulls
                    dot={{ r: 4, fill: '#9BA1A8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Achievements & Completed Recommendations */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#4267E8]" /> Achievement Milestones
              </CardTitle>
              <CardDescription>Unlock milestones through consistent payments and healthy utilization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {achievements.map((ach) => (
                <div
                  key={ach.key}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 ${
                    ach.unlocked
                      ? 'border-[#CBEAD8] bg-[#E1F3E9]/60 dark:border-[#29A66F]/30 dark:bg-[#29A66F]/10'
                      : 'border-[#EFEFEF] bg-[#FAFAFA] opacity-75 dark:border-slate-800 dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        ach.unlocked
                          ? 'bg-[#29A66F] text-white'
                          : 'bg-[#E8E9E8] text-[#777D85] dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {ach.unlocked ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#17191D] dark:text-white">{ach.title}</p>
                      <p className="text-xs text-[#777D85] dark:text-slate-300">{ach.description}</p>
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
                <p className="py-8 text-center text-sm text-[#777D85]">
                  Complete recommendations from the Recommendations tab to build your improvement log.
                </p>
              ) : (
                completedRecommendations.map((rec) => (
                  <div
                    key={rec._id}
                    className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-3.5 dark:border-slate-800 dark:bg-slate-900/40 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#17191D] dark:text-white">{rec.title}</p>
                      <p className="text-xs text-[#777D85]">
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

        <DisclaimerBanner text={projectionDisclaimer} />
      </div>
    </AppShell>
  );
}
