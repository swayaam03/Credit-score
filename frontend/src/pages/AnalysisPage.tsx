import { useEffect, useState } from 'react';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { RotateCcw, Sliders } from 'lucide-react';
import { toast } from 'sonner';
import { analysisService } from '@/services/analysisService';
import { getApiErrorMessage } from '@/services/api';
import type { CreditFactor, ModelWeights } from '@/types';
import { AppShell } from '@/components/layout/AppShell';
import { DisclaimerBanner } from '@/components/common/DisclaimerBanner';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

export function AnalysisPage() {
  const [loading, setLoading] = useState(true);
  const [savingWeights, setSavingWeights] = useState(false);
  const [savingInquiries, setSavingInquiries] = useState(false);
  const [score, setScore] = useState(650);
  const [category, setCategory] = useState('Good');
  const [factors, setFactors] = useState<CreditFactor[]>([]);
  const [weights, setWeights] = useState<ModelWeights>({
    paymentHistory: 35,
    creditUtilization: 30,
    creditAge: 15,
    creditMix: 10,
    creditInquiries: 10,
  });
  const [defaultWeights, setDefaultWeights] = useState<ModelWeights | null>(null);
  const [inquiries, setInquiries] = useState(1);
  const [methodologyNote, setMethodologyNote] = useState('');

  const loadAnalysis = () => {
    analysisService
      .getAnalysis()
      .then((res) => {
        setScore(res.currentScore);
        setCategory(res.scoreCategory);
        setFactors(res.factors);
        setWeights(res.modelWeights);
        setDefaultWeights(res.defaultWeights);
        setInquiries(res.recentInquiries);
        setMethodologyNote(res.methodologyNote);
      })
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnalysis();
  }, []);

  const weightTotal =
    Number(weights.paymentHistory || 0) +
    Number(weights.creditUtilization || 0) +
    Number(weights.creditAge || 0) +
    Number(weights.creditMix || 0) +
    Number(weights.creditInquiries || 0);

  const handleSaveWeights = async () => {
    if (Math.abs(weightTotal - 100) > 0.01) {
      toast.error('Model weights must sum to exactly 100%.');
      return;
    }
    try {
      setSavingWeights(true);
      const res = await analysisService.updateWeights(weights);
      setScore(res.currentScore);
      setCategory(res.scoreCategory);
      setFactors(res.factors);
      toast.success('Illustrative scoring weights updated!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingWeights(false);
    }
  };

  const handleResetWeights = async () => {
    if (!defaultWeights) return;
    setWeights(defaultWeights);
    try {
      setSavingWeights(true);
      const res = await analysisService.updateWeights(defaultWeights);
      setScore(res.currentScore);
      setCategory(res.scoreCategory);
      setFactors(res.factors);
      toast.success('Restored default illustrative model weights.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingWeights(false);
    }
  };

  const handleSaveInquiries = async () => {
    try {
      setSavingInquiries(true);
      const res = await analysisService.updateInquiries(inquiries);
      setScore(res.currentScore);
      setFactors(res.factors);
      toast.success('Recent inquiries updated and analysis recalculated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingInquiries(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <DashboardSkeleton />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
              Credit Health Analysis
            </h1>
            <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
              Transparent factor-by-factor breakdown and configurable illustrative scoring weights.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-[20px] border border-[#E8E9E8] bg-white px-5 py-3 shadow-2xs dark:border-slate-800 dark:bg-[#151922]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BA1A8]">Simulated Score</p>
              <p className="font-display text-2xl font-extrabold tabular-nums text-[#4267E8]">
                {score} <span className="text-xs font-semibold text-[#777D85]">({category})</span>
              </p>
            </div>
          </div>
        </div>

        {/* Chart & Configurable Model Weights */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Factor Health vs. Weighted Contribution</CardTitle>
              <CardDescription>
                Each factor is scored 0–100 and weighted according to your model configuration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={factors} margin={{ top: 10, right: 12, left: -16, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#777D85' }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                    />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#9BA1A8' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid #E8E9E8',
                        boxShadow: '0 8px 24px -8px rgba(23,25,29,0.12)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="normalizedScore" name="Factor Health (0–100)" fill="#4267E8" radius={[8, 8, 4, 4]} />
                    <Bar
                      dataKey="weightedContribution"
                      name="Weighted Pts Contribution"
                      fill="#17191D"
                      radius={[8, 8, 4, 4]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[#4267E8]" />
                  Model Configuration
                </CardTitle>
                <Badge variant={Math.abs(weightTotal - 100) < 0.01 ? 'success' : 'danger'}>
                  Total: {weightTotal}%
                </Badge>
              </div>
              <CardDescription>
                Adjust illustrative weights (must total 100%) to explore factor sensitivity.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {(
                [
                  ['paymentHistory', 'Payment History (%)'],
                  ['creditUtilization', 'Credit Utilization (%)'],
                  ['creditAge', 'Credit History Length (%)'],
                  ['creditMix', 'Credit Mix (%)'],
                  ['creditInquiries', 'Recent Credit Inquiries (%)'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-4">
                  <Label className="flex-1 text-xs sm:text-sm font-medium text-[#17191D] dark:text-slate-200">
                    {label}
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    className="w-24 text-right tabular-nums"
                    value={weights[key]}
                    onChange={(e) =>
                      setWeights((prev) => ({ ...prev, [key]: Math.max(0, Math.min(100, Number(e.target.value))) }))
                    }
                  />
                </div>
              ))}

              <div className="flex items-center gap-2 pt-2">
                <Button
                  variant="navy"
                  onClick={handleSaveWeights}
                  disabled={savingWeights || Math.abs(weightTotal - 100) > 0.01}
                  className="flex-1"
                >
                  {savingWeights ? 'Applying...' : 'Apply Weights'}
                </Button>
                <Button variant="outline" onClick={handleResetWeights} disabled={savingWeights}>
                  <RotateCcw className="h-4 w-4" /> Reset
                </Button>
              </div>

              <div className="border-t border-[#EFEFEF] dark:border-slate-800 pt-4 space-y-2">
                <Label htmlFor="inquiriesInput" className="text-xs font-medium text-[#777D85]">
                  Recent Hard Credit Inquiries (12 Months)
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="inquiriesInput"
                    type="number"
                    min={0}
                    max={30}
                    value={inquiries}
                    onChange={(e) => setInquiries(Math.max(0, Number(e.target.value)))}
                  />
                  <Button variant="outline" onClick={handleSaveInquiries} disabled={savingInquiries}>
                    {savingInquiries ? 'Saving...' : 'Update'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed 5 Factor Cards */}
        <div className="space-y-3.5">
          {factors.map((factor) => {
            const impactVariant =
              factor.impact === 'Helping' ? 'success' : factor.impact === 'Neutral' ? 'warning' : 'danger';
            const barClass =
              factor.impact === 'Helping'
                ? 'bg-[#29A66F]'
                : factor.impact === 'Neutral'
                  ? 'bg-[#E6A447]'
                  : 'bg-[#E16B79]';
            return (
              <Card key={factor.key} hoverable className="p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-[#17191D] dark:text-white">
                        {factor.label}
                      </h3>
                      <Badge variant={impactVariant}>{factor.impact} You</Badge>
                      <Badge variant="default">Status: {factor.status}</Badge>
                      <Badge variant="blue">Weight: {factor.weight}%</Badge>
                    </div>
                    <p className="text-sm font-semibold text-[#17191D] dark:text-slate-200 tabular-nums">
                      {factor.metricDisplay}
                    </p>
                    <p className="text-xs sm:text-sm text-[#777D85] dark:text-slate-400">{factor.explanation}</p>
                    <p className="text-xs font-medium text-[#4267E8] pt-1">
                      Actionable Tip: {factor.suggestion}
                    </p>
                  </div>

                  <div className="w-full md:w-56 shrink-0 space-y-2 rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-900/50">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#777D85]">Factor Health</span>
                      <span className="tabular-nums text-[#17191D] dark:text-white">{factor.normalizedScore} / 100</span>
                    </div>
                    <Progress value={factor.normalizedScore} barClassName={barClass} />
                    <p className="text-[11px] text-[#777D85] tabular-nums">
                      Contribution: <strong className="text-[#17191D] dark:text-slate-200">{factor.weightedContribution}</strong> / {factor.weight} pts
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <DisclaimerBanner text={methodologyNote} />
      </div>
    </AppShell>
  );
}
