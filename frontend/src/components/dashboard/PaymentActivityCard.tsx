import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PaymentItem } from '@/types';
import { formatCurrency } from '@/utilities/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface PaymentActivityCardProps {
  payments: PaymentItem[];
  overdueCount: number;
  dueSoonCount: number;
}

export function PaymentActivityCard({
  payments,
  overdueCount,
  dueSoonCount,
}: PaymentActivityCardProps) {
  const counts = useMemo(() => {
    const total = payments.length;
    const paid = payments.filter((p) => p.effectiveStatus === 'paid').length;
    const upcoming = payments.filter(
      (p) => p.effectiveStatus === 'upcoming' || p.effectiveStatus === 'due_soon'
    ).length;
    return {
      total,
      paid,
      upcoming,
      overdue: overdueCount || payments.filter((p) => p.effectiveStatus === 'overdue').length,
    };
  }, [payments, overdueCount]);

  const monthlyData = useMemo(() => {
    const buckets = new Map<string, { month: string; sortKey: number; amount: number; count: number }>();

    payments.forEach((p) => {
      const d = new Date(p.paidDate || p.dueDate);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const existing = buckets.get(key) || { month: label, sortKey: d.getTime(), amount: 0, count: 0 };
      existing.amount += Number(p.amount || 0);
      existing.count += 1;
      buckets.set(key, existing);
    });

    return Array.from(buckets.values()).sort((a, b) => a.sortKey - b.sortKey);
  }, [payments]);

  return (
    <Card hoverable className="flex flex-col justify-between">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div>
          <CardTitle>Payment Activity</CardTitle>
          <CardDescription>Monthly payment obligations and completion volume</CardDescription>
        </div>
        <Link
          to="/payments"
          className="inline-flex items-center gap-1 rounded-full border border-[#E8E9E8] bg-[#FAFAFA] px-3 py-1 text-xs font-semibold text-[#17191D] transition hover:bg-[#F1F2F1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          Manage <ArrowUpRight className="h-3.5 w-3.5 text-[#777D85]" />
        </Link>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 4 Clean Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: 'Total', value: counts.total, tone: 'text-[#17191D] dark:text-white bg-[#F7F8F7] dark:bg-slate-800/60' },
            { label: 'Successful', value: counts.paid, tone: 'text-[#1E8657] bg-[#E1F3E9]/70 dark:bg-[#29A66F]/15 dark:text-[#6EE0AA]' },
            { label: 'Upcoming', value: counts.upcoming, tone: 'text-[#3254CE] bg-[#E5EDFF]/70 dark:bg-[#4267E8]/15 dark:text-[#9BB5FF]' },
            {
              label: 'Overdue',
              value: counts.overdue,
              tone: counts.overdue > 0 ? 'text-[#C24557] bg-[#F9E6EE]/80 dark:bg-[#E16B79]/15 dark:text-[#F49AA5]' : 'text-[#777D85] bg-[#F7F8F7] dark:bg-slate-800/60',
            },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-2xl p-3 ${stat.tone}`}>
              <p className="text-[11px] font-medium opacity-80">{stat.label}</p>
              <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Soft Blue Gradient Bar Chart */}
        <div className="h-52 w-full">
          {monthlyData.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-[#E8E9E8] text-xs text-[#777D85]">
              Add payment reminders to see monthly payment trends.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="cbPaymentBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4267E8" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#E5EDFF" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#777D85' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#9BA1A8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(66, 103, 232, 0.06)' }}
                  formatter={(value, _name, item) => [
                    `${formatCurrency(Number(value))} (${item.payload.count} payments)`,
                    'Scheduled / Paid',
                  ]}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #E8E9E8',
                    boxShadow: '0 8px 24px -8px rgba(23,25,29,0.12)',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill="url(#cbPaymentBarGrad)"
                  radius={[10, 10, 4, 4]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {dueSoonCount > 0 && (
          <p className="text-[11px] font-medium text-[#B4731E] dark:text-[#F6C87E]">
            {dueSoonCount} payment{dueSoonCount > 1 ? 's' : ''} due within 5 days.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
