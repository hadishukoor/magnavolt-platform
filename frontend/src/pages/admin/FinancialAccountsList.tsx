import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { financialService } from '../../services/financialService';
import { CustomerFinancialAccount } from '../../types/financial.types';
import { exportAccountsListToCsv } from '../../utils/financialExportUtils';
import {
  Search,
  Filter,
  Download,
  Building2,
  User,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

export function FinancialAccountsList() {
  const [accounts, setAccounts] = useState<CustomerFinancialAccount[]>([]);
  const [search, setSearch] = useState<string>('');
  const [filterOverdue, setFilterOverdue] = useState<boolean>(false);
  const [filterBalanceOnly, setFilterBalanceOnly] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await financialService.getAccounts(search.trim() || undefined, filterOverdue, filterBalanceOnly);
      setAccounts(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load financial accounts directory.');
    } finally {
      setLoading(false);
    }
  }, [search, filterOverdue, filterBalanceOnly]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadAccounts();
  };

  const handleExportCsv = () => {
    exportAccountsListToCsv(accounts);
  };

  const totalReceivables = accounts.reduce((s, a) => s + a.currentBalanceDueAed, 0);
  const totalOverdue = accounts.reduce((s, a) => s + a.overdueBalanceAed, 0);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1">
            <Link to="/admin/financial" className="hover:text-slate-900">
              Financial Hub
            </Link>
            <span className="text-xs text-slate-400">/</span>
            <span className="text-xs font-bold text-slate-700">Accounts Receivable Directory</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Customer Financial Accounts & Statements
          </h1>
          <p className="text-xs text-slate-500">
            Consolidated B2B accounts, trade license metadata, aging balances, and real-time SOA access
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip (Unified Dark Typography) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Listed Accounts</div>
          <div className="text-xl font-bold font-mono text-slate-900">{accounts.length} Entities</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Receivables Listed</div>
          <div className="text-xl font-bold font-mono text-slate-900">AED {totalReceivables.toFixed(2)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Overdue Listed</div>
          <div className="text-xl font-bold font-mono text-slate-900 flex items-center space-x-1.5">
            {totalOverdue > 0 && <span className="w-2 h-2 rounded-full bg-red-600 inline-block flex-shrink-0" />}
            <span>AED {totalOverdue.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search company name, TRN, contact person, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-sm"
          >
            Search Accounts
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-medium flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter By:</span>
          </span>
          <button
            onClick={() => {
              setFilterOverdue(false);
              setFilterBalanceOnly(false);
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              !filterOverdue && !filterBalanceOnly
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Accounts
          </button>
          <button
            onClick={() => {
              setFilterBalanceOnly(!filterBalanceOnly);
              setFilterOverdue(false);
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              filterBalanceOnly
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Active Balance Due &gt; 0
          </button>
          <button
            onClick={() => {
              setFilterOverdue(!filterOverdue);
              setFilterBalanceOnly(false);
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              filterOverdue
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Overdue Invoices Only
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Accounts Directory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
          </div>
        ) : accounts.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No financial accounts matched the current search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3 px-4">Account / Entity</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">TRN & City</th>
                  <th className="py-3 px-3">Primary Contact</th>
                  <th className="py-3 px-3">Payment Terms</th>
                  <th className="py-3 px-3 text-right">Total Invoiced</th>
                  <th className="py-3 px-3 text-right">Balance Due</th>
                  <th className="py-3 px-3 text-right">Overdue</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {accounts.map((acc) => (
                  <tr key={`${acc.accountType}-${acc.accountId}`} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2.5">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-600 flex-shrink-0">
                          {acc.accountType === 'Company' ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
                        </div>
                        <div>
                          <Link
                            to={`/admin/financial/accounts/${acc.accountId}?type=${acc.accountType}`}
                            className="font-bold text-sm text-slate-900 hover:text-brand-orange hover:underline block"
                          >
                            {acc.accountName}
                          </Link>
                          {acc.tradeLicenseNumber && (
                            <span className="text-[10px] text-slate-400 font-mono">Lic: {acc.tradeLicenseNumber}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                        {acc.accountType === 'Company' ? 'Corporate B2B' : 'Individual Client'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      <div className="font-mono text-[11px] text-slate-700">{acc.trnNumber || '-'}</div>
                      <div className="text-[10px] text-slate-400">{acc.city}</div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                      <div className="font-medium">{acc.primaryContactName || '-'}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{acc.contactPhone || '-'}</div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded border font-medium text-[11px] ${
                        acc.paymentTerms && acc.paymentTerms !== 'Not Set'
                          ? 'bg-slate-100 text-slate-700 border-slate-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200/60 italic'
                      }`}>
                        {acc.paymentTerms && acc.paymentTerms.trim() !== '' ? acc.paymentTerms : 'Not Set'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-800 whitespace-nowrap">
                      AED {acc.totalInvoicedAed.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      AED {acc.currentBalanceDueAed.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                      {acc.overdueBalanceAed > 0 ? (
                        <span className="text-red-600">AED {acc.overdueBalanceAed.toFixed(2)}</span>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <Link
                        to={`/admin/financial/accounts/${acc.accountId}?type=${acc.accountType}`}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center space-x-1 transition-colors shadow-sm"
                      >
                        <span>Open Statement</span>
                        <ExternalLink className="w-3.5 h-3.5 text-brand-orange" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
