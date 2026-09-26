import React, { useEffect, useState } from 'react';
import {
  X,
  History,
  TrendingUp,
  TrendingDown,
  User,
  FileText,
  Clock,
  Package,
  Layers,
  AlertCircle
} from 'lucide-react';
import { PartDto, StockMovementDto } from '../../types/part.types';
import { partService } from '../../services/partService';

interface StockMovementHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  part: PartDto | null;
}

export const StockMovementHistoryModal: React.FC<StockMovementHistoryModalProps> = ({
  isOpen,
  onClose,
  part,
}) => {
  const [movements, setMovements] = useState<StockMovementDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && part) {
      fetchMovements(part.id);
    } else {
      setMovements([]);
      setError(null);
    }
  }, [isOpen, part]);

  const fetchMovements = async (partId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await partService.getStockMovements(partId);
      setMovements(data || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load stock movements history.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !part) return null;

  const getMovementBadge = (type: string) => {
    switch (type) {
      case 'InitialStock':
        return {
          label: 'Initial Stock',
          bg: 'bg-slate-100 dark:bg-slate-800',
          text: 'text-slate-700 dark:text-slate-300',
          border: 'border-slate-300 dark:border-slate-700',
        };
      case 'ManualAdjustment':
        return {
          label: 'Manual Adjustment',
          bg: 'bg-sky-50 dark:bg-sky-950/40',
          text: 'text-sky-700 dark:text-sky-300',
          border: 'border-sky-200 dark:border-sky-800',
        };
      case 'CatalogSync':
        return {
          label: 'Excel Sync',
          bg: 'bg-indigo-50 dark:bg-indigo-950/40',
          text: 'text-indigo-700 dark:text-indigo-300',
          border: 'border-indigo-200 dark:border-indigo-800',
        };
      case 'JobConsumption':
        return {
          label: 'Job Consumption',
          bg: 'bg-amber-50 dark:bg-amber-950/40',
          text: 'text-amber-700 dark:text-amber-300',
          border: 'border-amber-200 dark:border-amber-800',
        };
      case 'JobPartAdjustment':
        return {
          label: 'Job Adjustment',
          bg: 'bg-blue-50 dark:bg-blue-950/40',
          text: 'text-blue-700 dark:text-blue-300',
          border: 'border-blue-200 dark:border-blue-800',
        };
      case 'JobPartRemoved':
        return {
          label: 'Job Part Removed',
          bg: 'bg-cyan-50 dark:bg-cyan-950/40',
          text: 'text-cyan-700 dark:text-cyan-300',
          border: 'border-cyan-200 dark:border-cyan-800',
        };
      case 'JobCancellationReturn':
        return {
          label: 'Job Return',
          bg: 'bg-emerald-50 dark:bg-emerald-950/40',
          text: 'text-emerald-700 dark:text-emerald-300',
          border: 'border-emerald-200 dark:border-emerald-800',
        };
      case 'QuickFixConsumption':
        return {
          label: 'Quick Fix',
          bg: 'bg-rose-50 dark:bg-rose-950/40',
          text: 'text-rose-700 dark:text-rose-300',
          border: 'border-rose-200 dark:border-rose-800',
        };
      case 'PublicOrderSale':
        return {
          label: 'Public Store Sale',
          bg: 'bg-violet-50 dark:bg-violet-950/40',
          text: 'text-violet-700 dark:text-violet-300',
          border: 'border-violet-200 dark:border-violet-800',
        };
      case 'OrderCancellationReturn':
        return {
          label: 'Order Return',
          bg: 'bg-teal-50 dark:bg-teal-950/40',
          text: 'text-teal-700 dark:text-teal-300',
          border: 'border-teal-200 dark:border-teal-800',
        };
      default:
        return {
          label: type,
          bg: 'bg-slate-100 dark:bg-slate-800',
          text: 'text-slate-700 dark:text-slate-300',
          border: 'border-slate-300 dark:border-slate-700',
        };
    }
  };

  const totalInflow = movements
    .filter((m) => m.quantityDelta > 0)
    .reduce((sum, m) => sum + m.quantityDelta, 0);

  const totalOutflow = movements
    .filter((m) => m.quantityDelta < 0)
    .reduce((sum, m) => sum + Math.abs(m.quantityDelta), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Desktop Header (hidden md:flex) */}
        <div className="hidden md:flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-navy-50 dark:bg-navy-900/40 border border-navy-100 dark:border-navy-800 flex items-center justify-center text-navy-600 dark:text-navy-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Stock Movement History
                </h3>
                <span className="px-2.5 py-0.5 text-xs font-mono font-semibold bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md">
                  {part.partNumber}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {part.partName} • Category: {part.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
              <Package className="w-3.5 h-3.5" />
              <span>Current Stock: {part.stockQuantity} Units</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Header (md:hidden) */}
        <div className="md:hidden p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 flex-shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-navy-50 dark:bg-navy-900/40 border border-navy-100 dark:border-navy-800 flex items-center justify-center text-navy-600 dark:text-navy-400 flex-shrink-0 mt-0.5">
                <History className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Stock Movement History
                  </h3>
                  <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded border border-slate-300/60 dark:border-slate-700">
                    {part.partNumber}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1 leading-snug break-words">
                  {part.partName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Category: <span className="font-medium text-slate-700 dark:text-slate-300">{part.category}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 -mr-1 -mt-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors flex-shrink-0 min-h-[38px] min-w-[38px] flex items-center justify-center"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Stock Badge on Mobile */}
          <div className="mt-3 flex items-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
              <Package className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>Current Stock: <strong className="font-mono font-bold">{part.stockQuantity}</strong> Units</span>
            </div>
          </div>
        </div>

        {/* Desktop Metrics Summary Strip (hidden md:grid) */}
        <div className="hidden md:grid grid-cols-3 gap-4 px-6 py-3.5 bg-slate-100/60 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-800 text-xs flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block font-medium">Total Inflows</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">+{totalInflow} Units</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-md bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400">
              <TrendingDown className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block font-medium">Total Consumptions / Sales</span>
              <span className="text-sm font-bold text-rose-600 dark:text-rose-400 font-mono">-{totalOutflow} Units</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block font-medium">Ledger Audit Count</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white font-mono">{movements.length} Records</span>
            </div>
          </div>
        </div>

        {/* Mobile Metrics Summary Strip (md:hidden) */}
        <div className="md:hidden grid grid-cols-2 gap-2 p-3 bg-slate-100/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-xs flex-shrink-0">
          <div className="bg-white dark:bg-slate-800/90 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 flex-shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium truncate">Total Inflows</span>
              <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">+{totalInflow} Units</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800/90 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 flex-shrink-0">
              <TrendingDown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium truncate">Consumptions</span>
              <span className="text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 font-mono">-{totalOutflow} Units</span>
            </div>
          </div>

          <div className="col-span-2 bg-white dark:bg-slate-800/90 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 flex-shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">Ledger Audit Count</span>
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md">
              {movements.length} Records
            </span>
          </div>
        </div>

        {/* Content Body: Scrollable Ledger Content */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
              <div className="w-8 h-8 border-3 border-navy-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium">Loading immutable stock movement ledger...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-700 dark:text-rose-300 text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          ) : movements.length === 0 ? (
            <div className="text-center py-12 sm:py-16 px-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
              <History className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No Stock Movements Logged</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
                Stock changes from manual adjustments, technician job logging, quick fix, or public orders will appear here automatically.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile View: Purpose-Built Stock Movement Cards (md:hidden) */}
              <div className="md:hidden space-y-3">
                {movements.map((m) => {
                  const badge = getMovementBadge(m.movementType);
                  const isPositive = m.quantityDelta > 0;
                  const isNegative = m.quantityDelta < 0;
                  const dateObj = new Date(m.createdAt);

                  return (
                    <div
                      key={m.id}
                      className="bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5"
                    >
                      {/* Top Bar: Date / Time + Movement Type Badge */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                          <span>•</span>
                          <span>{dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                        </div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}>
                          {badge.label}
                        </span>
                      </div>

                      {/* Stock Level: Before / Change / After */}
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block">
                            Before
                          </span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 text-sm">
                            {m.quantityBefore}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block">
                            Change
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
                              isPositive
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : isNegative
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {isPositive ? `+${m.quantityDelta}` : m.quantityDelta}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block">
                            After
                          </span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                            {m.quantityAfter}
                          </span>
                        </div>
                      </div>

                      {/* Reference & Performed By Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                            Reference:
                          </span>
                          {m.referenceCode ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px] font-semibold border border-slate-200/80 dark:border-slate-700">
                              <FileText className="w-3 h-3 text-slate-400" />
                              {m.referenceCode}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-mono">—</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate max-w-[150px]">{m.performedByUserName || 'System Administrator'}</span>
                        </div>
                      </div>

                      {/* Reason & Notes: Full Width, Unclipped */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block mb-0.5">
                          Reason & Notes
                        </span>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200 break-words leading-relaxed">
                          {m.reason}
                        </p>
                        {m.notes && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 break-words leading-normal bg-slate-50/80 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                            {m.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop View: Wide Immutable Ledger Table (hidden md:block) */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                      <th className="py-3 px-4">Date / Time</th>
                      <th className="py-3 px-4">Movement Type</th>
                      <th className="py-3 px-4 text-center">Before</th>
                      <th className="py-3 px-4 text-center">Change</th>
                      <th className="py-3 px-4 text-center">After</th>
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Reason & Notes</th>
                      <th className="py-3 px-4">Performed By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {movements.map((m) => {
                      const badge = getMovementBadge(m.movementType);
                      const isPositive = m.quantityDelta > 0;
                      const isNegative = m.quantityDelta < 0;
                      const dateObj = new Date(m.createdAt);

                      return (
                        <tr key={m.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap text-slate-600 dark:text-slate-400">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>
                                {dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </span>
                              <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px]">
                                {dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}>
                              {badge.label}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-center font-mono text-slate-600 dark:text-slate-400">
                            {m.quantityBefore}
                          </td>

                          <td className="py-3 px-4 text-center whitespace-nowrap font-mono font-bold">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${
                                isPositive
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : isNegative
                                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {isPositive ? `+${m.quantityDelta}` : m.quantityDelta}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-900 dark:text-white">
                            {m.quantityAfter}
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap">
                            {m.referenceCode ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                                <FileText className="w-3 h-3 text-slate-400" />
                                {m.referenceCode}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>

                          <td className="py-3 px-4 max-w-xs">
                            <p className="text-slate-800 dark:text-slate-200 font-medium truncate" title={m.reason}>
                              {m.reason}
                            </p>
                            {m.notes && (
                              <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate" title={m.notes}>
                                {m.notes}
                              </p>
                            )}
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap text-slate-600 dark:text-slate-400">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              <span>{m.performedByUserName || 'System Administrator'}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
          <span className="text-center sm:text-left text-[11px] sm:text-xs">
            Read-only append-only audit trail • Certified system ledger
          </span>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold rounded-xl transition-colors min-h-[38px] text-center"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
