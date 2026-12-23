import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/utilities/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface CreditUtilizationCardProps {
  totalCreditLimit: number;
  outstandingBalance: number;
  utilizationRate: number;
}

export function CreditUtilizationCard({
  totalCreditLimit,
  outstandingBalance,
  utilizationRate,
}: CreditUtilizationCardProps) {
  const [simBalance, setSimBalance] = useState<number | null>(null);
  const activeSimBalance = simBalance ?? outstandingBalance;

  const availableCredit = Math.max(0, totalCreditLimit - outstandingBalance);
  const simUtil = totalCreditLimit > 0 ? Number(((activeSimBalance / totalCreditLimit) * 100).toFixed(1)) : 0;
  const simDiff = Number((simUtil - utilizationRate).toFixed(1));

  const donutData = [
    { name: 'Used Credit', value: Math.max(0, outstandingBalance), color: utilizationRate > 30 ? '#E16B79' : '#4267E8' },
    { name: 'Available Credit', value: Math.max(1, availableCredit), color: '#E1F3E9' },
  ];

  const barRows = [
    {
      label: 'Used Balance',
      amount: formatCurrency(outstandingBalance),
      pct: Math.min(100, utilizationRate),
      stripe: utilizationRate > 30 ? 'bg-stripe-pink' : 'bg-stripe-blue',
    },
    {
      label: 'Available Limit',
      amount: formatCurrency(availableCredit),
      pct: totalCreditLimit > 0 ? Math.min(100, (availableCredit / totalCreditLimit) * 100) : 0,
      stripe: 'bg-stripe-green',
    },
    {
      label: '30% Target Cap',
      amount: formatCurrency(Math.floor(totalCreditLimit * 0.3)),
      pct: 30,
      stripe: 'bg-stripe-amber',
    },
  ];

  return (
    <Card hoverable>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Credit Utilization</CardTitle>
        <Link
          to="/utilization"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8E9E8] text-[#777D85] transition hover:bg-[#F7F8F7] hover:text-[#17191D] dark:border-slate-700 dark:hover:bg-slate-800"
          title="Open Utilization Simulator"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Top Metric + Donut */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-[#17191D] dark:text-white">
                {utilizationRate}%
              </span>
              <Badge variant={utilizationRate <= 30 ? 'success' : utilizationRate <= 50 ? 'warning' : 'danger'}>
                {utilizationRate <= 30 ? 'Healthy ≤30%' : 'Above 30%'}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-[#777D85] dark:text-slate-400 tabular-nums">
              Limit: <strong className="text-[#17191D] dark:text-slate-200">{formatCurrency(totalCreditLimit)}</strong>
            </p>
          </div>

          <div className="h-18 w-18 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  innerRadius={22}
                  outerRadius={32}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => formatCurrency(Number(v))}
                  contentStyle={{ borderRadius: '12px', fontSize: '11px', border: '1px solid #E8E9E8' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Striped Horizontal Progress Breakdown (Reference-inspired) */}
        <div className="space-y-2.5">
          {barRows.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#777D85] dark:text-slate-400">{row.label}</span>
                <span className="font-semibold tabular-nums text-[#17191D] dark:text-white">{row.amount}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F2F1] dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${row.stripe}`}
                  style={{ width: `${Math.max(4, row.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Balance Comparison Slider */}
        <div className="rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] p-3 dark:border-slate-800 dark:bg-slate-900/50 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#17191D] dark:text-slate-200">
              Interactive Balance Check
            </span>
            <span className="font-bold tabular-nums text-[#4267E8]">
              {simUtil}%{' '}
              <span className="text-[11px] font-medium text-[#777D85]">
                ({simDiff > 0 ? `+${simDiff}%` : `${simDiff}%`})
              </span>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(totalCreditLimit, outstandingBalance, 10000)}
            step={1000}
            value={activeSimBalance}
            onChange={(e) => setSimBalance(Number(e.target.value))}
            aria-label="Adjust outstanding balance to compare utilization"
            className="w-full accent-[#4267E8] cursor-pointer h-1.5"
          />
          <div className="flex items-center justify-between text-[11px] text-[#777D85] tabular-nums">
            <span>Simulated Balance: {formatCurrency(activeSimBalance)}</span>
            {activeSimBalance !== outstandingBalance && (
              <button
                type="button"
                onClick={() => setSimBalance(null)}
                className="font-semibold text-[#4267E8] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
