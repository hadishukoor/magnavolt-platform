import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { financialService } from '../../services/financialService';
import { FinancialSummary, CustomerFinancialAccount } from '../../types/financial.types';
import { AgingBreakdownCard } from '../../components/financial/AgingBreakdownCard';
import { exportAccountsListToCsv } from '../../utils/financialExportUtils';
import {
  TrendingUp,
  AlertCircle,
  Users,
  CreditCard,
  Building2,
  ArrowRight,
  Download,
  Receipt,
} from 'lucide-react';

export function FinancialDashboard() {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [topAccounts, setTopAccounts] = useState<CustomerFinancialAccount[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [sumData, accountsData] = await Promise.all([
        financialService.getOverview(),
        financialService.getAccounts(undefined, false, true),
      ]);
      setSummary(sumData);
      setTopAccounts(accountsData.slice(0, 5));
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load financial overview data.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportDirectory = async () => {
    try {
      const allAccounts = await financialService.getAccounts();
      exportAccountsListToCsv(allAccounts);
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 space-y-2">
        <div className="flex items-center space-x-2 font-bold">
          <AlertCircle className="w-5 h-5" />
          <span>Error loading Financial Dashboard</span>
        </div>
        <p className="text-xs">{error || 'Unknown error occurred.'}</p>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Financial Management & Accounts Receivable
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time corporate sub-ledger, customer SOA consolidation, and aging analysis
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportDirectory}
            className="px-4 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export AR Directory (CSV)</span>
          </button>
          <Link
            to="/admin/financial/accounts"
            className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Users className="w-4 h-4 text-brand-orange" />
            <span>Customer Financial Accounts</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Receivables */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Receivables</span>
            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-slate-900">
              AED {summary.totalReceivablesAed.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Active open balance across {summary.totalActiveAccounts} accounts
            </div>
          </div>
        </div>

        {/* Overdue Receivables */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Overdue Balance</span>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-slate-900">
              AED {summary.totalOverdueAed.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center space-x-1">
              {summary.totalOverdueAed > 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-600 inline-block flex-shrink-0" />}
              <span>Overdue in {summary.overdueAccountsCount} accounts</span>
            </div>
          </div>
        </div>

        {/* Total Invoiced */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Invoiced</span>
            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-slate-900">
              AED {summary.totalInvoicedAed.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Gross lifetime billed services & parts</div>
          </div>
        </div>

        {/* Total Collected */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Collections</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-slate-900">
              AED {summary.totalCollectedAed.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Settled payments received in bank/cash</div>
          </div>
        </div>
      </div>

      {/* Aging Breakdown Card */}
      <AgingBreakdownCard
        aging={{
          currentAed: summary.agingCurrentAed,
          days1To30Aed: summary.aging1To30Aed,
          days31To60Aed: summary.aging31To60Aed,
          days61To90Aed: summary.aging61To90Aed,
          days90PlusAed: summary.aging90PlusAed,
          totalOutstandingAed: summary.totalReceivablesAed,
        }}
        totalReceivables={summary.totalReceivablesAed}
      />

      {/* Top Open Accounts Spotlight */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Highest Outstanding Accounts</h3>
            <p className="text-xs text-slate-500">Clients with highest open balance due</p>
          </div>
          <Link
            to="/admin/financial/accounts"
            className="text-xs font-bold text-slate-900 hover:text-brand-orange flex items-center space-x-1 transition-colors"
          >
            <span>View All Accounts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Account / Entity</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4 text-right">Invoiced (AED)</th>
                <th className="py-3 px-4 text-right">Paid (AED)</th>
                <th className="py-3 px-4 text-right">Balance Due (AED)</th>
                <th className="py-3 px-4 text-right">Overdue (AED)</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {topAccounts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No open receivable balances found.
                  </td>
                </tr>
              ) : (
                topAccounts.map((acc) => (
                  <tr key={`${acc.accountType}-${acc.accountId}`} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 flex items-center space-x-2">
                      <Building2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>{acc.accountName}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {acc.accountType === 'Company' ? 'Corporate B2B' : 'Direct Customer'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{acc.city}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">
                      AED {acc.totalInvoicedAed.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">
                      AED {acc.totalPaidAed.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      AED {acc.currentBalanceDueAed.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      {acc.overdueBalanceAed > 0 ? (
                        <span className="text-red-700 font-bold">AED {acc.overdueBalanceAed.toFixed(2)}</span>
                      ) : (
                        <span className="text-slate-400">AED 0.00</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Link
                        to={`/admin/financial/accounts/${acc.accountId}?type=${acc.accountType}`}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg inline-block transition-colors shadow-sm"
                      >
                        Statement (SOA)
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
