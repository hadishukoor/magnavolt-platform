import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { financialService } from '../../services/financialService';
import {
  CustomerSoa,
  CustomerFinancialAccount,
  OutstandingInvoiceReportItem,
  PaymentHistoryReportItem,
  WorkHistoryReportItem,
} from '../../types/financial.types';
import { exportCustomerSoaToCsv } from '../../utils/financialExportUtils';
import { SoaLedgerTable } from '../../components/financial/SoaLedgerTable';
import { InvoicesLedgerTab } from '../../components/financial/InvoicesLedgerTab';
import { PaymentsTab } from '../../components/financial/PaymentsTab';
import { WorkHistoryTab } from '../../components/financial/WorkHistoryTab';
import { AgingBreakdownCard } from '../../components/financial/AgingBreakdownCard';
import {
  Building2,
  User,
  Download,
  Calendar,
  Receipt,
  AlertCircle,
  CheckCircle2,
  Wrench,
  FileSpreadsheet,
} from 'lucide-react';

export function CustomerFinancialDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const accountType = (searchParams.get('type') as 'Company' | 'Customer') || 'Company';

  const [soa, setSoa] = useState<CustomerSoa | null>(null);
  const [invoices, setInvoices] = useState<OutstandingInvoiceReportItem[]>([]);
  const [payments, setPayments] = useState<PaymentHistoryReportItem[]>([]);
  const [workHistory, setWorkHistory] = useState<WorkHistoryReportItem[]>([]);

  const [activeTab, setActiveTab] = useState<'soa' | 'invoices' | 'payments' | 'work'>('soa');

  // Date Range State
  const now = new Date();
  const currentYear = now.getFullYear();
  const [fromDate, setFromDate] = useState<string>(`${currentYear}-01-01`);
  const [toDate, setToDate] = useState<string>(now.toISOString().slice(0, 10));
  const [activePreset, setActivePreset] = useState<string>('YTD');

  const [loading, setLoading] = useState<boolean>(true);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const accountId = parseInt(id || '0', 10);

  const loadFinancialData = useCallback(async () => {
    if (!accountId) return;
    try {
      setLoading(true);
      setError(null);

      const [soaData, invsData, pmtsData, wrkData] = await Promise.all([
        financialService.getCustomerSoa(accountId, accountType, fromDate, toDate),
        financialService.getOutstandingInvoices(accountId, accountType),
        financialService.getPaymentHistory(accountId, accountType, fromDate, toDate),
        financialService.getWorkHistory(accountId, accountType, fromDate, toDate),
      ]);

      setSoa(soaData);
      setInvoices(invsData);
      setPayments(pmtsData);
      setWorkHistory(wrkData);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load Statement of Account.');
    } finally {
      setLoading(false);
    }
  }, [accountId, accountType, fromDate, toDate]);

  useEffect(() => {
    loadFinancialData();
  }, [loadFinancialData]);

  // Presets Handlers
  const handlePresetSelect = (preset: string) => {
    setActivePreset(preset);
    const yr = now.getFullYear();

    switch (preset) {
      case 'THIS_MONTH': {
        const start = new Date(yr, now.getMonth(), 1).toISOString().slice(0, 10);
        const end = new Date(yr, now.getMonth() + 1, 0).toISOString().slice(0, 10);
        setFromDate(start);
        setToDate(end);
        break;
      }
      case 'LAST_MONTH': {
        const start = new Date(yr, now.getMonth() - 1, 1).toISOString().slice(0, 10);
        const end = new Date(yr, now.getMonth(), 0).toISOString().slice(0, 10);
        setFromDate(start);
        setToDate(end);
        break;
      }
      case 'YTD': {
        setFromDate(`${yr}-01-01`);
        setToDate(now.toISOString().slice(0, 10));
        break;
      }
      case 'LAST_YEAR': {
        setFromDate(`${yr - 1}-01-01`);
        setToDate(`${yr - 1}-12-31`);
        break;
      }
      case 'ALL_TIME': {
        setFromDate('2020-01-01');
        setToDate(now.toISOString().slice(0, 10));
        break;
      }
      default:
        break;
    }
  };

  // PDF Download Handlers
  const handleDownloadSoaPdf = async () => {
    if (!soa) return;
    try {
      setDownloadingPdf(true);
      const blob = await financialService.downloadCustomerSoaPdf(accountId, accountType, fromDate, toDate);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `StatementOfAccount-${soa.account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}-${toDate}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF download error', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadOutstandingPdf = async () => {
    if (!soa) return;
    try {
      const blob = await financialService.downloadOutstandingInvoicesPdf(accountId, accountType);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `OutstandingInvoices-${soa.account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Outstanding PDF error', err);
    }
  };

  const handleDownloadPaymentsPdf = async () => {
    if (!soa) return;
    try {
      const blob = await financialService.downloadPaymentHistoryPdf(accountId, accountType, fromDate, toDate);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `PaymentHistory-${soa.account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Payments PDF error', err);
    }
  };

  const handleDownloadWorkPdf = async () => {
    if (!soa) return;
    try {
      const blob = await financialService.downloadWorkHistoryPdf(accountId, accountType, fromDate, toDate);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `WorkHistory-${soa.account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Work PDF error', err);
    }
  };

  if (loading && !soa) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (error || !soa) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 space-y-2">
        <div className="flex items-center space-x-2 font-bold">
          <AlertCircle className="w-5 h-5" />
          <span>Error loading Statement of Account</span>
        </div>
        <p className="text-xs">{error || 'Account not found.'}</p>
        <Link
          to="/admin/financial/accounts"
          className="inline-block px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
        >
          Return to Accounts Directory
        </Link>
      </div>
    );
  }

  const account: CustomerFinancialAccount = soa.account;

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Breadcrumbs & Header Bar */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1">
            <Link to="/admin/financial" className="hover:text-slate-900">
              Financial Hub
            </Link>
            <span>/</span>
            <Link to="/admin/financial/accounts" className="hover:text-slate-900">
              Accounts Directory
            </Link>
            <span>/</span>
            <span className="font-bold text-slate-700">{account.accountName}</span>
          </div>

          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-slate-900 text-white rounded-xl shadow-sm">
              {account.accountType === 'Company' ? (
                <Building2 className="w-6 h-6 text-brand-orange" />
              ) : (
                <User className="w-6 h-6 text-brand-orange" />
              )}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex flex-wrap items-center gap-2">
                <span>{account.accountName}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-800 border border-slate-200">
                  {account.accountType === 'Company' ? 'Corporate B2B Account' : 'Direct Individual Client'}
                </span>
              </h1>
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                {account.trnNumber && (
                  <span className="font-mono text-slate-700 font-semibold">TRN: {account.trnNumber}</span>
                )}
                {account.tradeLicenseNumber && (
                  <span className="font-mono text-slate-500">License: {account.tradeLicenseNumber}</span>
                )}
                <span>City: {account.city}</span>
                <span>Terms: <span className={account.paymentTerms && account.paymentTerms !== 'Not Set' ? 'font-semibold text-slate-700' : 'text-slate-400 italic'}>{account.paymentTerms && account.paymentTerms.trim() !== '' ? account.paymentTerms : 'Not Set'}</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Master Action Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => exportCustomerSoaToCsv(soa)}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
            title="Download Excel / CSV Statement"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600" />
            <span>Export SOA (CSV)</span>
          </button>

          <button
            onClick={handleDownloadSoaPdf}
            disabled={downloadingPdf}
            className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center justify-center space-x-1.5 transition-colors shadow-sm disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-brand-orange" />
            <span>{downloadingPdf ? 'Generating PDF...' : 'Download Full SOA (PDF)'}</span>
          </button>
        </div>
      </div>

      {/* Date Period Selector Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 sm:gap-4">
        {/* Preset Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs w-full lg:w-auto">
          <span className="text-slate-400 font-bold uppercase text-[10px] mr-1 flex items-center space-x-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Period:</span>
          </span>
          {[
            { id: 'THIS_MONTH', label: 'This Month' },
            { id: 'LAST_MONTH', label: 'Last Month' },
            { id: 'YTD', label: 'Year To Date' },
            { id: 'LAST_YEAR', label: 'Last Year' },
            { id: 'ALL_TIME', label: 'All Time' },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => handlePresetSelect(p.id)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-bold transition-colors ${
                activePreset === p.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Custom Range Inputs */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 text-xs w-full lg:w-auto">
          <div className="flex items-center space-x-1.5 flex-1 sm:flex-initial">
            <span className="text-slate-500 font-medium shrink-0">From:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setActivePreset('CUSTOM');
              }}
              className="w-full sm:w-auto px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
          </div>
          <div className="flex items-center space-x-1.5 flex-1 sm:flex-initial">
            <span className="text-slate-500 font-medium shrink-0">To:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setActivePreset('CUSTOM');
              }}
              className="w-full sm:w-auto px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Financial Statement KPI Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Opening Balance */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Forwarded Opening Balance</div>
          <div className="text-xl font-bold font-mono text-slate-900">AED {soa.openingBalanceAed.toFixed(2)}</div>
          <div className="text-[10px] text-slate-400 font-medium">As of {soa.statementFromDate.slice(0, 10)}</div>
        </div>

        {/* Period Debits */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Period Debits (Invoiced)</div>
          <div className="text-xl font-bold font-mono text-slate-900">AED {soa.totalPeriodDebitsAed.toFixed(2)}</div>
          <div className="text-[10px] text-slate-500 font-medium">Charges in selected range</div>
        </div>

        {/* Period Credits */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Period Credits (Settled)</div>
          <div className="text-xl font-bold font-mono text-slate-900">AED {soa.totalPeriodCreditsAed.toFixed(2)}</div>
          <div className="text-[10px] text-slate-500 font-medium">Payments in selected range</div>
        </div>

        {/* Closing Balance Due */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Closing Balance Due</div>
          <div className="text-2xl font-black font-mono text-slate-900">
            AED {soa.closingBalanceAed.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-500 font-medium flex items-center space-x-1">
            {soa.closingBalanceAed > 0 ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 inline-block flex-shrink-0" />
                <span>Outstanding Net Receivable</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block flex-shrink-0" />
                <span>Settled In Full</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Aging Breakdown */}
      <AgingBreakdownCard aging={soa.agingSummary} totalReceivables={soa.closingBalanceAed} />

      {/* Tab Navigation */}
      <div className="border-b border-slate-200 overflow-x-auto no-scrollbar">
        <nav className="flex space-x-4 sm:space-x-8 -mb-px text-xs font-bold min-w-max" aria-label="Tabs">
          {[
            { id: 'soa', label: 'Statement of Account (SOA)', count: soa.periodTransactions.length },
            { id: 'invoices', label: 'Invoices Ledger & AR', count: invoices.length, icon: Receipt },
            { id: 'payments', label: 'Payment Receipts', count: payments.length, icon: CheckCircle2 },
            { id: 'work', label: 'Service & Work Orders', count: workHistory.length, icon: Wrench },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-1 border-b-2 flex items-center space-x-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] ${
                    activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Contents */}
      {activeTab === 'soa' && (
        <SoaLedgerTable
          transactions={soa.periodTransactions}
          openingBalance={soa.openingBalanceAed}
          openingDate={soa.statementFromDate}
        />
      )}

      {activeTab === 'invoices' && (
        <InvoicesLedgerTab
          invoices={invoices}
          onDownloadReport={handleDownloadOutstandingPdf}
        />
      )}

      {activeTab === 'payments' && (
        <PaymentsTab
          payments={payments}
          onDownloadReport={handleDownloadPaymentsPdf}
        />
      )}

      {activeTab === 'work' && (
        <WorkHistoryTab
          workHistory={workHistory}
          onDownloadReport={handleDownloadWorkPdf}
        />
      )}
    </div>
  );
}
