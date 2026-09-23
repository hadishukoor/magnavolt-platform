import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuotations, useEligibleServiceRequestsForQuotation } from '../../features/quotations/hooks/useQuotations';
import { quotationService } from '../../services/quotationService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  FileText,
  Search,
  Download,
  Plus,
  ChevronRight,
  CheckCircle2,
  Calendar,
  AlertCircle,
  X,
} from 'lucide-react';
import { formatPersistedTimestamp } from '../../utils/dateUtils';
import { getQuotationStatusBadgeConfig } from '../../utils/quotationStatusUtils';

export function TechnicianQuotationsList() {
  const navigate = useNavigate();
  const { data: quotations, isLoading, isError, refetch } = useQuotations();
  const { data: eligibleRequests } = useEligibleServiceRequestsForQuotation();
  const { addToast } = useToastStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showEligibleModal, setShowEligibleModal] = useState(false);

  const consolidatedQuotations = useMemo(() => {
    if (!quotations) return [];
    const map = new Map<string, typeof quotations[0]>();
    for (const q of quotations) {
      const key = q.serviceRequestId ? `SR_${q.serviceRequestId}` : `CQ_${q.parentQuotationId || q.id}_${q.quotationNumber.split('-R')[0]}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, q);
      } else {
        const isCurrentActive = q.status !== 'Revised' && String(q.status) !== '3';
        const isExistingActive = existing.status !== 'Revised' && String(existing.status) !== '3';
        if (isCurrentActive && !isExistingActive) {
          map.set(key, q);
        } else if (isCurrentActive === isExistingActive && q.id > existing.id) {
          map.set(key, q);
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [quotations]);

  const filteredQuotations = useMemo(() => {
    if (!consolidatedQuotations) return [];
    if (!searchTerm.trim()) return consolidatedQuotations;
    const term = searchTerm.toLowerCase();
    return consolidatedQuotations.filter((q) => {
      const num = q.quotationNumber.toLowerCase();
      const srRef = (q.serviceRequestReference || `sr-${q.serviceRequestId}`).toLowerCase();
      const cust = (q.customerName || '').toLowerCase();
      const comp = (q.companyName || '').toLowerCase();
      return num.includes(term) || srRef.includes(term) || cust.includes(term) || comp.includes(term);
    });
  }, [consolidatedQuotations, searchTerm]);

  const handleDownloadPdf = async (e: React.MouseEvent, id: number, quoteNum: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const blob = await quotationService.downloadPdf(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Quotation-${quoteNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        description: 'Failed to generate quotation PDF.',
      });
    }
  };

  const getStatusBadge = (status: any) => {
    const config = getQuotationStatusBadgeConfig(status);
    return (
      <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold border ${config.badgeClass}`}>
        <span className={`w-1 h-1 rounded-full ${config.dotClass} shrink-0`} />
        <span>{config.label}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs items={[{ label: 'Field Operations', path: '/tech/jobs' }, { label: 'Commercial Quotations' }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5 mb-1">
            <FileText className="h-6 w-6 text-[#E09C47] flex-shrink-0" />
            <span>Commercial Quotations</span>
          </h1>
          <p className="text-xs text-slate-500">
            Technical repair proposals and pre-bills linked to assigned field service tickets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!eligibleRequests || eligibleRequests.length === 0) {
              setShowEligibleModal(true);
              return;
            }
            if (eligibleRequests.length === 1) {
              navigate(`/tech/quotations/new?serviceRequestId=${eligibleRequests[0].id}&returnTo=quotations`);
              return;
            }
            setShowEligibleModal(true);
          }}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold text-xs transition-all shadow-sm hover:shadow-md active:scale-95 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-white" />
          <span>New Quotation</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search quotation #, SR-XXXX, customer, company..."
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 shadow-sm transition-colors"
        />
      </div>

      {/* Quotations Feed */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center text-slate-500 text-sm font-medium">
          Loading commercial quotations...
        </div>
      ) : isError ? (
        <div className="bg-white rounded-xl border border-rose-200 shadow-sm p-8 text-center bg-rose-50/50">
          <p className="text-sm text-rose-700 font-bold">Failed to fetch quotations.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-white font-bold"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredQuotations.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <CheckCircle2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Quotations Found</h3>
          <p className="text-sm text-slate-500 mt-1">
            {searchTerm ? 'No quotations match your search.' : 'You have no quotations logged yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredQuotations.map((q) => (
            <div
              key={q.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between transition-all shadow-sm hover:shadow-md group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-black text-sm text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {q.quotationNumber}
                    </span>
                    {q.serviceRequestId && (
                      <Link
                        to={`/tech/jobs/${q.serviceRequestId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono font-bold text-[10px] text-amber-900 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 rounded border border-amber-200 transition-colors flex items-center space-x-1"
                        title="View linked service request job card"
                      >
                        <span>{q.serviceRequestReference || `SR-${String(q.serviceRequestId).padStart(4, '0')}`}</span>
                      </Link>
                    )}
                  </div>
                  {getStatusBadge(q.status)}
                </div>

                <div className="space-y-0.5 mb-3">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#E09C47] transition-colors">
                    {q.companyName || q.customerName}
                  </h3>
                  {q.companyName && (
                    <p className="text-xs text-slate-500 font-medium">Contact: {q.customerName}</p>
                  )}
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 mb-3 space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Items: {q.items?.length || 0}</span>
                    <span className="text-slate-900 font-black font-mono">
                      {q.totalAmountAed?.toFixed(2)} AED
                    </span>
                  </div>
                  {q.discountAmountAed && q.discountAmountAed > 0 ? (
                    <div className="text-[10px] text-rose-600 font-medium">
                      Discount: -{q.discountAmountAed.toFixed(2)} AED
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center text-[11px] text-slate-500 space-x-2 mb-3 font-medium">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Issued: {formatPersistedTimestamp(q.createdAt, false)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={(e) => handleDownloadPdf(e, q.id, q.quotationNumber)}
                  className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
                  title="Download Quotation PDF"
                >
                  <Download className="h-4 w-4" />
                </button>

                <Link
                  to={`/tech/quotations/${q.id}`}
                  className="flex-1 py-2.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-xs"
                >
                  <span>View Details</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Eligible Service Requests Selection / Explanatory Modal */}
      {showEligibleModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-brand-orange" />
                <h2 className="text-base font-bold text-slate-900">
                  Select Job for Commercial Quotation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowEligibleModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!eligibleRequests || eligibleRequests.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="max-w-sm mx-auto space-y-1">
                  <h3 className="text-sm font-bold text-slate-900">No Jobs Eligible for Quotation</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Commercial quotations can only be prepared after you start field work (&quot;Start Work&quot;) and submit diagnostic findings on an assigned ticket.
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    to="/tech/jobs"
                    className="inline-flex items-center px-4 py-2 bg-brand-orange hover:opacity-90 text-white font-bold text-xs rounded-lg shadow-xs transition-opacity cursor-pointer"
                  >
                    View Active Field Jobs
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Select an active, diagnosed job from your assigned queue to generate a proposal:
                </p>
                <div className="max-h-64 overflow-y-auto space-y-2 divide-y divide-slate-100">
                  {eligibleRequests.map((sr) => (
                    <div
                      key={sr.id}
                      onClick={() => {
                        setShowEligibleModal(false);
                        navigate(`/tech/quotations/new?serviceRequestId=${sr.id}&returnTo=quotations`);
                      }}
                      className="p-3 hover:bg-amber-50/70 rounded-xl border border-slate-200 hover:border-amber-300 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-xs text-brand-orange">
                            {sr.referenceCode}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            • {sr.equipmentType || 'Machinery'}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 truncate mt-0.5">
                          {sr.companyName || sr.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate font-sans">
                          {sr.diagnosticFindings || sr.problemDescription}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-amber-600 shrink-0 transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

