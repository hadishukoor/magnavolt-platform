import { AgingSummary } from '../../types/financial.types';
import { Clock, AlertCircle } from 'lucide-react';

interface AgingBreakdownCardProps {
  aging: AgingSummary;
  totalReceivables: number;
}

export function AgingBreakdownCard({ aging, totalReceivables }: AgingBreakdownCardProps) {
  const safeTotal = totalReceivables > 0 ? totalReceivables : 1;
  const overdueTotal = Math.max(0, aging.totalOutstandingAed - aging.currentAed);

  const buckets = [
    {
      label: 'Current / Not Due',
      amount: aging.currentAed,
      topBorder: 'border-t-slate-400',
      dotColor: 'bg-slate-400',
      barColor: 'bg-slate-400',
    },
    {
      label: '1 - 30 Days',
      amount: aging.days1To30Aed,
      topBorder: 'border-t-slate-600',
      dotColor: 'bg-slate-600',
      barColor: 'bg-slate-600',
    },
    {
      label: '31 - 60 Days',
      amount: aging.days31To60Aed,
      topBorder: 'border-t-amber-500',
      dotColor: 'bg-amber-500',
      barColor: 'bg-amber-500',
    },
    {
      label: '61 - 90 Days',
      amount: aging.days61To90Aed,
      topBorder: 'border-t-orange-500',
      dotColor: 'bg-orange-500',
      barColor: 'bg-orange-500',
    },
    {
      label: '90+ Days (Critical)',
      amount: aging.days90PlusAed,
      topBorder: 'border-t-red-600',
      dotColor: 'bg-red-600',
      barColor: 'bg-red-600',
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-slate-700" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Accounts Receivable Aging Analysis (By Due Date)
          </h3>
        </div>
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
          <span>Total Overdue:</span>
          <span className="font-mono font-bold text-slate-900 flex items-center space-x-1">
            {overdueTotal > 0 && <AlertCircle className="w-3.5 h-3.5 text-red-600 inline" />}
            <span>AED {overdueTotal.toFixed(2)}</span>
          </span>
        </div>
      </div>

      {/* Modern Progress Bar Breakdown */}
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
        {buckets.map((b, idx) => {
          const pct = Math.max(0, Math.min(100, (b.amount / safeTotal) * 100));
          if (pct === 0) return null;
          return (
            <div
              key={idx}
              style={{ width: `${pct}%` }}
              className={`${b.barColor} transition-all duration-500 hover:opacity-90`}
              title={`${b.label}: AED ${b.amount.toFixed(2)} (${pct.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      {/* Clean White Bucket Cards Grid with Subtle Top Severity Borders */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {buckets.map((b, idx) => {
          const pct = totalReceivables > 0 ? (b.amount / totalReceivables) * 100 : 0;
          return (
            <div
              key={idx}
              className={`bg-white rounded-xl border border-slate-200 border-t-2 ${b.topBorder} shadow-sm p-3.5 space-y-1 transition-all hover:border-slate-300 ${
                idx === 4 ? 'col-span-2 md:col-span-1' : ''
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-600 truncate flex items-center">
                <span className={`w-1.5 h-1.5 rounded-full ${b.dotColor} inline-block mr-1.5 flex-shrink-0`} />
                <span className="truncate">{b.label}</span>
              </div>
              <div className="text-sm font-bold font-mono text-slate-900">
                AED {b.amount.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-400 font-medium">{pct.toFixed(1)}% of AR</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
