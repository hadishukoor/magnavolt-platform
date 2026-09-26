import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  useQuotations,
  useSendQuotationEmail,
  useGenerateInvoice,
} from '../../features/quotations/hooks/useQuotations';
import { quotationService } from '../../services/quotationService';
import { QuotationDto, QuotationStatus } from '../../types/quotation.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { NewQuotationChoiceModal } from '../../features/quotations/components/NewQuotationChoiceModal';
import { useToastStore } from '../../store/useToastStore';
import { formatUaeDate } from '../../utils/dateUtils';
import {
  Plus,
  Search,
  Filter,
  Eye,
  FileText,
  Download,
  Mail,
  Receipt,
  AlertCircle,
  Building,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import {
  normalizeQuotationStatus,
  getQuotationStatusBadgeConfig,
} from '../../utils/quotationStatusUtils';

export function QuotationsList() {
  const [searchParams] = useSearchParams();
  const initialReqId = searchParams.get('serviceRequestId');
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const { data: quotations, isLoading, isError } = useQuotations();
  const sendEmailMutation = useSendQuotationEmail();
  const generateInvoiceMutation = useGenerateInvoice();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'SERVICE' | 'COMMERCIAL'>('ALL');
  const [isChoiceModalOpen, setIsChoiceModalOpen] = useState(false);

  useEffect(() => {
    if (initialReqId && !isNaN(Number(initialReqId))) {
      navigate(`/admin/quotations/new?serviceRequestId=${initialReqId}`);
    }
  }, [initialReqId, navigate]);
  const [emailTarget, setEmailTarget] = useState<QuotationDto | null>(null);
  const [overrideEmail, setOverrideEmail] = useState('');

  const [invoiceTarget, setInvoiceTarget] = useState<QuotationDto | null>(null);
  const [paymentTermsDays, setPaymentTermsDays] = useState(30);

  const getStatusBadge = (status: QuotationStatus) => {
    const config = getQuotationStatusBadgeConfig(status);
    return (
      <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-[11px] font-bold border ${config.badgeClass}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass} shrink-0`} />
        <span>{config.label}</span>
      </span>
    );
  };

  const isCommercialQuotation = (q: QuotationDto) => {
    const t = q.quotationType;
    return t === 'Commercial' || t === 2 || q.quotationNumber.startsWith('CQ-');
  };

  // Deduplicate and consolidate to only 1 visible quotation per ticket / standalone proposal
  const consolidatedQuotations = useMemo(() => {
    if (!quotations) return [];
    const map = new Map<string, QuotationDto>();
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

  const filteredQuotations = (consolidatedQuotations || []).filter((q: QuotationDto) => {
    const term = searchTerm.toLowerCase();
    const isCommercial = isCommercialQuotation(q);

    // Type filter
    if (typeFilter === 'SERVICE' && isCommercial) return false;
    if (typeFilter === 'COMMERCIAL' && !isCommercial) return false;

    const matchesSearch =
      q.quotationNumber.toLowerCase().includes(term) ||
      (q.serviceRequestReference || `sr-${q.serviceRequestId || ''}`).toLowerCase().includes(term) ||
      (q.projectName && q.projectName.toLowerCase().includes(term)) ||
      (q.customerReference && q.customerReference.toLowerCase().includes(term)) ||
      q.customerName.toLowerCase().includes(term) ||
      (q.companyName && q.companyName.toLowerCase().includes(term));

    let matchesStatus = statusFilter === 'ALL';
    if (!matchesStatus) {
      const canonicalStatus = normalizeQuotationStatus(q.status);
      const filterLower = statusFilter.toLowerCase();
      if (filterLower === 'draft') {
        matchesStatus = canonicalStatus === 'Draft';
      } else if (filterLower === 'sent') {
        matchesStatus = canonicalStatus === 'Sent';
      } else if (filterLower === 'approved') {
        matchesStatus = canonicalStatus === 'Approved';
      } else if (filterLower === 'invoiced') {
        matchesStatus = canonicalStatus === 'Invoiced';
      } else if (filterLower === 'revised' || filterLower === 'superseded') {
        matchesStatus = canonicalStatus === 'Revised';
      } else if (filterLower === 'rejected') {
        matchesStatus = canonicalStatus === 'Rejected';
      } else {
        matchesStatus = canonicalStatus.toLowerCase() === filterLower;
      }
    }

    return matchesSearch && matchesStatus;
  });

  const handleDownloadPdf = async (q: QuotationDto) => {
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: `Preparing QuestPDF document for ${q.quotationNumber}...` });
      const blob = await quotationService.downloadPdf(q.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Quotation-${q.quotationNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Generation Error', description: 'Failed to download PDF document.' });
    }
  };

  const handleWhatsApp = async (q: QuotationDto) => {
    const phone = q.customerPhone || (q as any).phoneSnapshot;
    if (phone !== undefined && (!phone || phone.replace(/[^0-9]/g, '').length < 7)) {
      addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      return;
    }
    try {
      const res = await quotationService.getWhatsAppUrl(q.id);
      if (res?.whatsAppUrl) {
        window.open(res.whatsAppUrl, '_blank');
      } else {
        addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || '';
      if (errMsg.toLowerCase().includes('phone')) {
        addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      } else {
        addToast({ type: 'error', title: 'WhatsApp Sharing Failed', description: 'Could not generate WhatsApp share URL.' });
      }
    }
  };

  const handleSendEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTarget) return;
    await sendEmailMutation.mutateAsync({
      id: emailTarget.id,
      data: { overrideRecipientEmail: overrideEmail || undefined },
    });
    setEmailTarget(null);
    setOverrideEmail('');
  };

  const handleGenerateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceTarget) return;
    await generateInvoiceMutation.mutateAsync({
      quotationId: invoiceTarget.id,
      paymentTermsDays: Number(paymentTermsDays),
    });
    setInvoiceTarget(null);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quotations & Commercial Proposals"
        subtitle="Commercial Price Estimates, Independent Machinery Proposals & Service Quotes"
        action={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/quotations/new')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 hover:text-slate-900 shadow-xs transition-all cursor-pointer dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Wrench className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>Service Quotation</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/quotations/new-custom')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg bg-brand-orange hover:opacity-90 text-white shadow-xs transition-all border-none cursor-pointer"
            >
              <Plus className="h-4 w-4 text-white" />
              <span>New Commercial Quotation</span>
            </button>
          </div>
        }
      />

      {/* Filter Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white dark:bg-slate-800">
        <CardContent className="p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search quotation #, project, customer, company..."
              className="pl-9 h-10 text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
            {/* Type Filter Buttons */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setTypeFilter('ALL')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  typeFilter === 'ALL'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All Types
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('SERVICE')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center ${
                  typeFilter === 'SERVICE'
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-500 hover:text-blue-600'
                }`}
              >
                <Wrench className="w-3 h-3 mr-1" />
                Service
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('COMMERCIAL')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center ${
                  typeFilter === 'COMMERCIAL'
                    ? 'bg-white dark:bg-slate-800 text-brand-orange shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-brand-orange'
                }`}
              >
                <Sparkles className="w-3 h-3 mr-1 text-brand-orange" />
                Commercial
              </button>
            </div>

            <div className="flex items-center space-x-2 flex-1 sm:flex-initial">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 font-semibold focus:ring-2 focus:ring-slate-900 focus:outline-none w-full sm:w-auto"
              >
                <option value="ALL">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Invoiced">Invoiced</option>
                <option value="Revised">Superseded</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table & Mobile Quotation Cards */}
      <Card className="border-slate-200 dark:border-slate-700 shadow-xs bg-white dark:bg-slate-800">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-700">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between">
            <span>Quotations & Proposals Ledger ({filteredQuotations.length})</span>
            {typeFilter !== 'ALL' && (
              <span className="text-xs font-normal text-slate-500">
                Filtered by {typeFilter.toLowerCase()} proposals
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={5} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-red-600 space-y-2">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="font-bold">Failed to load quotations from backend host.</p>
            </div>
          ) : filteredQuotations.length > 0 ? (
            <>
              {/* Desktop Operational Ledger */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider border-y border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="py-3 px-4">Quotation / Type</th>
                      <th className="py-3 px-3">Revision</th>
                      <th className="py-3 px-4">Customer & Project</th>
                      <th className="py-3 px-4 text-right">Total Amount (AED)</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-4">Valid Until</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700 font-medium">
                    {filteredQuotations.map((q: QuotationDto) => {
                      const isCommercial = isCommercialQuotation(q);

                      return (
                        <tr key={q.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-750 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono font-bold text-slate-900 dark:text-white">{q.quotationNumber}</span>
                              {isCommercial ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800">
                                  COMMERCIAL
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                  SERVICE
                                </span>
                              )}
                            </div>
                            {q.serviceRequestId && (
                              <Link
                                to={`/admin/service-requests/${q.serviceRequestId}`}
                                className="font-mono text-[10px] text-blue-700 dark:text-blue-400 hover:text-blue-900 hover:underline font-bold block mt-0.5"
                              >
                                {q.serviceRequestReference || `SR-${String(q.serviceRequestId).padStart(4, '0')}`}
                              </Link>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold whitespace-nowrap text-slate-700 dark:text-slate-300">
                            v{q.revisionNumber}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-900 dark:text-white">{q.customerName}</span>
                              {q.projectName && (
                                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                                  {q.projectName}
                                </span>
                              )}
                              {q.companyName && !q.projectName && (
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center mt-0.5">
                                  <Building className="h-3 w-3 mr-1 text-slate-400" />
                                  {q.companyName}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-black text-slate-900 dark:text-white text-sm font-mono whitespace-nowrap">
                            {q.totalAmountAed.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">{getStatusBadge(q.status)}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-mono whitespace-nowrap">
                            {formatUaeDate(q.validUntil)}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                            <Link to={`/admin/quotations/${q.id}`}>
                              <Button size="sm" variant="ghost" className="h-8 px-2 text-slate-600 dark:text-slate-300 hover:text-slate-900" title="View Details">
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDownloadPdf(q)}
                              className="h-8 px-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50"
                              title="Download QuestPDF"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEmailTarget(q)}
                              className="h-8 px-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                              title="Send Email"
                            >
                              <Mail className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleWhatsApp(q)}
                              className="h-8 px-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50"
                              title="Share via WhatsApp"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5" />
                            </Button>
                            {!isCommercial && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setInvoiceTarget(q)}
                                className="h-8 px-2 text-amber-600 dark:text-amber-400 hover:bg-amber-50"
                                title="Generate Immutable Invoice"
                              >
                                <Receipt className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Purpose-Built Quotation Cards */}
              <div className="block lg:hidden divide-y divide-slate-100 dark:divide-slate-700">
                {filteredQuotations.map((q: QuotationDto) => {
                  const isCommercial = isCommercialQuotation(q);

                  return (
                    <div key={q.id} className="p-4 bg-white dark:bg-slate-800 space-y-3">
                      {/* Top Row: Ref, Type Badge, Revision */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-extrabold text-slate-900 dark:text-white text-sm tracking-tight">
                            {q.quotationNumber}
                          </span>
                          {isCommercial ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800">
                              COMMERCIAL
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              SERVICE
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                          v{q.revisionNumber}
                        </span>
                      </div>

                      {/* Linked Service Request (if applicable) */}
                      {q.serviceRequestId && (
                        <div>
                          <Link
                            to={`/admin/service-requests/${q.serviceRequestId}`}
                            className="font-mono text-xs text-blue-700 dark:text-blue-400 hover:underline font-bold inline-flex items-center"
                          >
                            <Wrench className="w-3.5 h-3.5 mr-1" />
                            <span>{q.serviceRequestReference || `SR-${String(q.serviceRequestId).padStart(4, '0')}`}</span>
                          </Link>
                        </div>
                      )}

                      {/* Customer & Project / Company */}
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-sm">{q.customerName}</div>
                        {q.projectName && (
                          <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                            {q.projectName}
                          </div>
                        )}
                        {q.companyName && !q.projectName && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center mt-0.5">
                            <Building className="h-3 w-3 mr-1 text-slate-400" />
                            <span>{q.companyName}</span>
                          </div>
                        )}
                      </div>

                      {/* Financial Amount & Status Badge */}
                      <div className="bg-slate-50 dark:bg-slate-900/40 rounded-lg p-3 border border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Amount</span>
                          <span className="font-mono font-black text-slate-900 dark:text-white text-base">
                            AED {q.totalAmountAed.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                            Valid until: {formatUaeDate(q.validUntil)}
                          </div>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          {getStatusBadge(q.status)}
                        </div>
                      </div>

                      {/* Action Buttons Grid: Touch-Friendly 2-Column Responsive Layout */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                        <Link to={`/admin/quotations/${q.id}`} className="w-full">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full h-9 px-2 text-slate-700 dark:text-slate-200 bg-slate-50 hover:bg-slate-100 border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center space-x-1.5"
                            title="View Details"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-500" />
                            <span>View Details</span>
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownloadPdf(q)}
                          className="h-9 px-2 text-blue-700 dark:text-blue-400 bg-blue-50/50 hover:bg-blue-100 border-blue-200 dark:border-blue-900 text-xs font-semibold flex items-center justify-center space-x-1.5"
                          title="Download PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEmailTarget(q)}
                          className="h-9 px-2 text-slate-700 dark:text-slate-300 bg-slate-50 hover:bg-slate-100 border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center space-x-1.5"
                          title="Send Email"
                        >
                          <Mail className="h-3.5 w-3.5 text-slate-500" />
                          <span>Email</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleWhatsApp(q)}
                          className="h-9 px-2 text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 hover:bg-emerald-100 border-emerald-200 dark:border-emerald-900 text-xs font-semibold flex items-center justify-center space-x-1.5"
                          title="WhatsApp"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </Button>
                        {!isCommercial && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setInvoiceTarget(q)}
                            className="col-span-2 sm:col-span-4 h-9 px-2 text-amber-700 dark:text-amber-400 bg-amber-50/50 hover:bg-amber-100 border-amber-200 dark:border-amber-900 text-xs font-bold flex items-center justify-center space-x-1.5"
                            title="Generate Invoice"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            <span>Generate Invoice</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <FileText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">No Commercial Quotations Found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Choice Modal: Option 1 (Service) vs Option 2 (Commercial) */}
      <NewQuotationChoiceModal
        isOpen={isChoiceModalOpen}
        onClose={() => setIsChoiceModalOpen(false)}
        onSelectServiceQuotation={() => navigate('/admin/quotations/new')}
      />

      {/* Modal 2: Send Email Dialog */}
      <Dialog isOpen={!!emailTarget} onClose={() => setEmailTarget(null)} title={`Send Email — ${emailTarget?.quotationNumber || ''}`}>
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Send quotation PDF directly to customer. Leave override email blank to use registered customer email address.
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Override Recipient Email (Optional)</label>
            <Input
              type="email"
              placeholder="e.g. accounting@company.ae"
              value={overrideEmail}
              onChange={(e) => setOverrideEmail(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEmailTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-brand-primary hover:bg-slate-800 text-white"
              isLoading={sendEmailMutation.isPending}
            >
              Dispatch Email
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Generate Invoice Dialog */}
      <Dialog isOpen={!!invoiceTarget} onClose={() => setInvoiceTarget(null)} title={`Generate Invoice — ${invoiceTarget?.quotationNumber || ''}`}>
        <form onSubmit={handleGenerateInvoiceSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Generate 100% immutable billing invoice snapshot from approved quotation totals ({invoiceTarget?.totalAmountAed.toFixed(2)} AED).
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Terms (Days)</label>
            <Input
              type="number"
              min={0}
              value={paymentTermsDays}
              onChange={(e) => setPaymentTermsDays(Number(e.target.value))}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setInvoiceTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              isLoading={generateInvoiceMutation.isPending}
            >
              Generate Invoice Snapshot
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
