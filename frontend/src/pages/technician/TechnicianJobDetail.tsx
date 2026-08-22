import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  useServiceRequestDetail,
  useServiceRequestActivities,
  useRecordDiagnosis,
  useStartWork,
  useCompleteAndInvoiceServiceRequest,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { useQuotations } from '../../features/quotations/hooks/useQuotations';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { invoiceService } from '../../services/invoiceService';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  ChevronLeft,
  Building,
  User,
  CheckCircle2,
  Stethoscope,
  Plus,
  FileText,
  Receipt,
  AlertCircle,
  Zap,
  Play,
  Download,
  Loader2,
  ShieldAlert,
  MapPin,
  Package,
} from 'lucide-react';
import {
  formatPersistedTimestamp,
  formatUaeDate,
} from '../../utils/dateUtils';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ServiceRequestHistoryCard } from '../../components/common/ServiceRequestHistoryCard';
import { JobSparePartsSection } from '../../components/technician/JobSparePartsSection';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { isQuickFixJob } from '../../utils/quickFixUtils';
import { useToastStore } from '../../store/useToastStore';
import { ServiceRequestCompletionResultDto } from '../../types/serviceRequest.types';

export function TechnicianJobDetail() {
  const { id } = useParams<{ id: string }>();
  const jobId = Number(id);

  const { addToast } = useToastStore();

  const { data: job, isLoading, isError } = useServiceRequestDetail(jobId);
  const { data: activities } = useServiceRequestActivities(jobId);
  const recordDiagnosisMutation = useRecordDiagnosis();
  const startWorkMutation = useStartWork();
  const completeAndInvoiceMutation = useCompleteAndInvoiceServiceRequest();
  const { data: allQuotations } = useQuotations();
  const { data: allInvoices } = useInvoices();

  // Diagnosis Modal State
  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [diagnosticFindings, setDiagnosticFindings] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [recommendedScope, setRecommendedScope] = useState('');

  // Complete & Invoice Modal State
  const [completeInvoiceOpen, setCompleteInvoiceOpen] = useState(false);
  const [selectedQuotationId, setSelectedQuotationId] = useState<number | null>(null);
  const [laborCharge, setLaborCharge] = useState<number>(150);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isVatApplied, setIsVatApplied] = useState<boolean>(true);
  const [paymentTerms, setPaymentTerms] = useState<string>('Immediate Cash');
  const [isPaidImmediate, setIsPaidImmediate] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [warrantyDuration, setWarrantyDuration] = useState<number>(90);
  const [warrantyUnit, setWarrantyUnit] = useState<string>('Days');
  const [warrantyDescription, setWarrantyDescription] = useState<string>(
    'Commercial warranty on OEM spare parts & workmanship'
  );

  // Success Result State for Post-Completion Modal
  const [resultData, setResultData] = useState<ServiceRequestCompletionResultDto | null>(null);

  // Memoize linked documents
  const linkedQuotations = useMemo(
    () => allQuotations?.filter((q) => q.serviceRequestId === jobId) || [],
    [allQuotations, jobId]
  );
  const linkedInvoices = useMemo(
    () => allInvoices?.filter((inv) => inv.serviceRequestId === jobId) || [],
    [allInvoices, jobId]
  );

  // Identify any active Admin Overrides on this job
  const overrideActivities = (activities || []).filter(
    (a) => a.isOverride || (a.action && a.action.toUpperCase().includes('ADMIN OVERRIDE'))
  );
  const latestOverride = overrideActivities.length > 0 ? overrideActivities[0] : null;

  // Financial Calculations for Complete & Invoice
  const selectedQuotation = useMemo(() => {
    if (!selectedQuotationId) return null;
    return linkedQuotations.find((q) => q.id === selectedQuotationId) || null;
  }, [selectedQuotationId, linkedQuotations]);

  const partsSubtotal = useMemo(() => {
    return (job?.requiredParts || []).reduce(
      (acc, p) => acc + (p.totalPriceAed ?? p.quantity * p.unitPriceAed),
      0
    );
  }, [job?.requiredParts]);

  const grossSubtotal = useMemo(() => {
    if (selectedQuotation) {
      return selectedQuotation.subtotalAed ?? selectedQuotation.totalAmountAed;
    }
    return Number(laborCharge || 0) + partsSubtotal;
  }, [selectedQuotation, laborCharge, partsSubtotal]);

  const activeDiscount = useMemo(() => {
    if (selectedQuotation) {
      return selectedQuotation.discountAmountAed ?? 0;
    }
    return Number(discountAmount || 0);
  }, [selectedQuotation, discountAmount]);

  const taxableSubtotal = useMemo(() => {
    return Math.max(0, grossSubtotal - activeDiscount);
  }, [grossSubtotal, activeDiscount]);

  const vatAmount = useMemo(() => {
    if (selectedQuotation) {
      return selectedQuotation.isVatApplied
        ? Math.round(taxableSubtotal * ((selectedQuotation.vatRate || 5) / 100) * 100) / 100
        : 0;
    }
    return isVatApplied ? Math.round(taxableSubtotal * 0.05 * 100) / 100 : 0;
  }, [selectedQuotation, taxableSubtotal, isVatApplied]);

  const grandTotal = useMemo(() => {
    return Math.round((taxableSubtotal + vatAmount) * 100) / 100;
  }, [taxableSubtotal, vatAmount]);

  const handleSaveDiagnosis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosticFindings.trim()) return;

    await recordDiagnosisMutation.mutateAsync({
      id: jobId,
      data: {
        diagnosticFindings,
        estimatedLaborHours: estimatedHours ? Number(estimatedHours) : 0,
        recommendedScope: recommendedScope || '',
      },
    });
    setDiagnosisOpen(false);
  };

  const handleOpenCompleteInvoiceModal = () => {
    if (!job) return;
    setCompletionNotes(job.recommendedScope ? `Completed service: ${job.recommendedScope}` : '');
    const calculatedLabor = job.estimatedLaborHours ? Number(job.estimatedLaborHours) * 100 : 150;
    setLaborCharge(calculatedLabor);
    if (linkedQuotations.length > 0) {
      setSelectedQuotationId(linkedQuotations[0].id);
    } else {
      setSelectedQuotationId(null);
    }
    setCompleteInvoiceOpen(true);
  };

  const handleCompleteAndInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completionNotes.trim()) {
      addToast({
        type: 'error',
        title: 'Missing Completion Notes',
        description: 'Please describe the work performed and completion summary.',
      });
      return;
    }

    try {
      const result = await completeAndInvoiceMutation.mutateAsync({
        id: jobId,
        data: {
          quotationId: selectedQuotationId || undefined,
          laborCharge: Number(laborCharge || 0),
          discountAmount: Number(discountAmount || 0),
          isVatApplied,
          vatRate: 5.0,
          paymentTerms,
          immediatePayment:
            isPaidImmediate && paymentTerms !== 'Credit Sale'
              ? {
                  amount: grandTotal,
                  paymentMethod,
                  paymentReference: paymentReference.trim() || undefined,
                  notes: 'Immediate on-site settlement upon service completion.',
                }
              : undefined,
          completionNotes: completionNotes.trim(),
          warrantyDuration: Number(warrantyDuration || 90),
          warrantyUnit,
          warrantyDescription,
        },
      });

      setCompleteInvoiceOpen(false);
      setResultData(result);
    } catch {
      // Error handled by mutation toast
    }
  };

  const handleDownloadPdf = async (invoiceId: number, invoiceNum: string) => {
    try {
      const blob = await invoiceService.downloadPdf(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice-${invoiceNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({
        type: 'error',
        title: 'PDF Download Failed',
        description: 'Could not generate official invoice PDF document.',
      });
    }
  };

  const handleWhatsAppCustomer = (res: ServiceRequestCompletionResultDto) => {
    const phone = res.serviceRequest.customerPhone || job?.customerPhone;
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${res.serviceRequest.contactPerson || res.serviceRequest.customerName},\n\n` +
      `Your service request ${res.serviceRequest.referenceCode} has been successfully completed by MAGNAVOLT Technical Services.\n\n` +
      `Official Tax Invoice: ${res.invoice.invoiceNumber}\n` +
      `Total Amount: AED ${res.invoice.totalAmountAed?.toFixed(2)}\n` +
      `Status: ${res.invoice.balanceDueAed === 0 ? 'PAID' : 'ISSUED / BALANCE DUE'}\n\n` +
      `Thank you for choosing MAGNAVOLT Commercial Laundry & Kitchen Machinery Technical Services LLC-SPC.`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  if (isLoading) {
    return <div className="py-20 text-center text-slate-400 text-xs font-medium">Loading work order details...</div>;
  }

  if (isError || !job) {
    return (
      <div className="p-8 bg-white border border-slate-200 rounded-xl text-center space-y-3 shadow-sm">
        <AlertCircle className="h-10 w-10 text-[#E09C47] mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Work Order Not Found</h3>
        <p className="text-xs text-slate-500">You may not be assigned to this ticket or it may have been removed.</p>
        <Link to="/tech/jobs" className="inline-block mt-2 px-4 py-2 rounded-lg bg-slate-900 text-xs font-bold text-white">
          Back to Assigned Jobs
        </Link>
      </div>
    );
  }

  const isCompleted = String(job.status).toLowerCase() === 'completed' || Number(job.status) === 6;
  const isInProgress = String(job.status).toLowerCase() === 'inprogress' || Number(job.status) === 4;
  const hasDiagnosis = Boolean(job.diagnosticFindings && job.diagnosticFindings.trim().length > 0);
  const hasScope = Boolean(job.recommendedScope && job.recommendedScope.trim().length > 0);
  const canComplete = isInProgress && hasDiagnosis && hasScope;

  return (
    <div className="space-y-6 max-w-5xl mx-auto font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Field Operations', path: '/tech/jobs' },
          { label: 'Assigned Jobs', path: '/tech/jobs' },
          { label: job.referenceCode || `SR #${jobId}` },
        ]}
      />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-start sm:items-center space-x-3 min-w-0">
          <Link
            to="/tech/jobs"
            className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors shrink-0 mt-0.5 sm:mt-0"
            title="Back to Assigned Jobs"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                {job.referenceCode}
              </span>
              {isQuickFixJob(job) && <QuickFixBadge size="xs" />}
              <PriorityBadge priority={job.priority} size="xs" />

              {/* Status Badge */}
              {isCompleted ? (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black uppercase tracking-wide">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                  <span>Work Completed</span>
                </span>
              ) : isInProgress ? (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black uppercase tracking-wide">
                  <Zap className="h-3 w-3 text-brand-orange fill-current shrink-0" />
                  <span>Work in Progress</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold uppercase tracking-wide">
                  <span>Pending Start</span>
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 truncate">
              {job.companyName || job.customerName}
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
          {isCompleted ? null : !isInProgress ? (
            <button
              onClick={() => startWorkMutation.mutate(jobId)}
              disabled={startWorkMutation.isPending}
              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-brand-orange hover:bg-[#c98b3c] text-white font-black text-xs inline-flex items-center justify-center space-x-1.5 transition-colors shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current shrink-0" />
              <span>{startWorkMutation.isPending ? 'Starting Work...' : 'START WORK'}</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  setDiagnosticFindings(job.diagnosticFindings || '');
                  setEstimatedHours(job.estimatedLaborHours?.toString() || '');
                  setRecommendedScope(job.recommendedScope || '');
                  setDiagnosisOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs inline-flex items-center space-x-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Stethoscope className="h-3.5 w-3.5 text-purple-600 shrink-0" />
                <span>{job.diagnosedAt ? 'Update Diagnosis' : 'Log Diagnosis'}</span>
              </button>

              {/* UNIFIED FINAL INVOICE & COMPLETE ACTION */}
              <button
                onClick={handleOpenCompleteInvoiceModal}
                disabled={!canComplete || completeAndInvoiceMutation.isPending}
                title={!canComplete ? "Complete on-site diagnosis and recommended scope before generating invoice & completing" : undefined}
                className={`px-3.5 py-2 rounded-lg font-black text-xs inline-flex items-center space-x-1.5 transition-all shadow-xs shrink-0 whitespace-nowrap ${
                  canComplete
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-700/20 active:scale-98 cursor-pointer"
                    : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                }`}
              >
                {completeAndInvoiceMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-white shrink-0" />
                ) : (
                  <Receipt className="h-3.5 w-3.5 text-white shrink-0" />
                )}
                <span>{completeAndInvoiceMutation.isPending ? 'CREATING INVOICE...' : 'CREATE FINAL INVOICE & COMPLETE JOB'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ADMIN OVERRIDE SYNCHRONIZATION BANNER (If Admin Intervened) */}
      {latestOverride && (
        <div className="p-4 bg-amber-500/10 border-2 border-amber-400 rounded-xl shadow-xs space-y-1.5 text-amber-950">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0" />
            <span className="font-black text-xs uppercase tracking-wider font-mono">
              Administrative Workflow Update
            </span>
            <span className="text-[10px] font-mono text-amber-800 ml-auto">
              {formatPersistedTimestamp(latestOverride.createdAt, true)}
            </span>
          </div>
          <p className="text-xs text-amber-900 font-semibold leading-relaxed">
            An administrator (<strong className="text-slate-950 font-bold">{latestOverride.performedByUsername}</strong>) updated this service ticket:
          </p>
          <div className="p-3 bg-white/90 border border-amber-300 rounded-lg text-xs font-mono text-slate-900 space-y-1">
            <div className="font-bold text-slate-800">{latestOverride.action}</div>
            {latestOverride.overrideReason && (
              <div className="text-amber-900 font-sans text-xs pt-1 border-t border-amber-100">
                <strong>Justification:</strong> {latestOverride.overrideReason}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Grid: Customer Card + Machinery + Diagnostic Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left 2 Cols: Details & Diagnostic Logs */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Customer & Facility Information Bar */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Customer & Facility Information</span>
              {job.customerId ? (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Account #{job.customerId}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Phone / WhatsApp Client
                </span>
              )}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div className="flex items-start space-x-3 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                <Building className="h-4 w-4 text-[#E09C47] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">Business / Facility</div>
                  <div className="text-xs font-bold text-slate-900">{job.businessName || job.companyName || 'Commercial Client'}</div>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                <User className="h-4 w-4 text-[#E09C47] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">On-Site Contact</div>
                  <div className="text-xs font-bold text-slate-900">{job.contactPerson || job.customerName}</div>
                </div>
              </div>
            </div>

            {/* Service Location & Landmark Notes */}
            <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-200/80 mb-3 text-xs space-y-1">
              <div className="text-slate-500 text-[11px] font-semibold flex items-center space-x-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Service Address:</span>
                <strong className="text-slate-900 font-bold">{job.serviceAddress || job.serviceLocation || 'Dubai, UAE'}</strong>
              </div>
              {job.landmarkNotes && (
                <div className="text-[11px] text-slate-600 font-mono bg-white p-2 rounded border border-slate-200 mt-1 flex items-start space-x-1">
                  <span className="font-bold shrink-0">Access / Landmark:</span>
                  <span>{job.landmarkNotes}</span>
                </div>
              )}
            </div>
          </div>

          {/* Problem & Diagnostics Panel */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-4">
            <div>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1">
                Reported Issue & Client Problem Description
              </h2>
              <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 leading-relaxed font-mono">
                {job.problemDescription || 'No problem description recorded.'}
              </p>
            </div>

            {/* Diagnostics Logs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Stethoscope className="h-3.5 w-3.5 text-purple-600" />
                  <span>On-Site Diagnostics & Technical Scope</span>
                </h3>
                {job.diagnosedAt && (
                  <span className="text-[10px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-mono font-bold">
                    Diagnosed: {formatPersistedTimestamp(job.diagnosedAt, true)}
                  </span>
                )}
              </div>

              {job.diagnosticFindings ? (
                <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-xl space-y-3 text-xs">
                  <div>
                    <span className="font-black text-purple-900 uppercase text-[10px] block mb-1">Root Cause Findings:</span>
                    <p className="text-slate-800 leading-relaxed bg-white/80 p-3 rounded-lg border border-purple-100">
                      {job.diagnosticFindings}
                    </p>
                  </div>
                  <div>
                    <span className="font-black text-purple-900 uppercase text-[10px] block mb-1">Recommended Scope:</span>
                    <p className="text-slate-800 leading-relaxed bg-white/80 p-3 rounded-lg border border-purple-100">
                      {job.recommendedScope}
                    </p>
                  </div>
                  {job.estimatedLaborHours !== undefined && job.estimatedLaborHours > 0 && (
                    <div className="text-[11px] text-purple-900 font-medium">
                      Estimated Labor: <strong className="font-bold">{job.estimatedLaborHours} Hours</strong>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                  No on-site diagnosis recorded yet. Click <strong>LOG DIAGNOSIS</strong> to record inspection findings.
                </div>
              )}
            </div>
          </div>

          {/* Spare Parts Inventory Ledger for Job */}
          <JobSparePartsSection
            job={job}
            isReadOnly={isCompleted}
          />

          {/* Service Request History */}
          <ServiceRequestHistoryCard serviceRequestId={jobId} />
        </div>

        {/* Right Col: Commercials, Quotations, Invoices & Summary */}
        <div className="space-y-4 sm:space-y-6">
          {/* Progress Prerequisites Card */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-5 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-3">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">
              Workflow Lifecycle Prerequisite Checklist
            </h2>

            <div className="space-y-2">
              {/* Step 1: Start Work */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center space-x-2.5">
                  {isInProgress || isCompleted ? (
                    <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      ✓
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0">
                      1
                    </div>
                  )}
                  <span className={isInProgress || isCompleted ? "font-bold text-slate-800" : "font-medium text-slate-500"}>
                    Start Work Order
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {isInProgress || isCompleted ? 'In Progress' : 'Pending'}
                </span>
              </div>

              {/* Step 2: Diagnostic Findings */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center space-x-2.5">
                  {hasDiagnosis ? (
                    <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      ✓
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0">
                      2
                    </div>
                  )}
                  <span className={hasDiagnosis ? "font-bold text-slate-800" : "font-medium text-slate-500"}>
                    Diagnostic Findings
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {hasDiagnosis ? 'Recorded' : 'Required'}
                </span>
              </div>

              {/* Step 3: Recommended Scope */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center space-x-2.5">
                  {hasScope ? (
                    <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      ✓
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0">
                      3
                    </div>
                  )}
                  <span className={hasScope ? "font-bold text-slate-800" : "font-medium text-slate-500"}>
                    Recommended Scope
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {hasScope ? 'Recorded' : 'Required'}
                </span>
              </div>

              {/* Step 4: Final Invoicing & Completion */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center space-x-2.5">
                  {isCompleted ? (
                    <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      ✓
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0">
                      4
                    </div>
                  )}
                  <span className={isCompleted ? "font-bold text-slate-800" : "font-medium text-slate-500"}>
                    Final Invoice & Close Ticket
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {isCompleted ? 'Invoiced & Closed' : 'Closing Step'}
                </span>
              </div>
            </div>

            {/* Completion Gate Helper / Status Banner */}
            {!isCompleted && (
              <div className="pt-2">
                {!isInProgress ? (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium leading-relaxed flex items-center space-x-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Click <strong>START WORK</strong> above before logging diagnosis or completing this service request.</span>
                  </div>
                ) : !canComplete ? (
                  <div className="p-2.5 rounded-lg bg-purple-50 border border-purple-200 text-[11px] text-purple-900 font-medium leading-relaxed flex items-center space-x-1.5">
                    <FileText className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    <span>Record on-site diagnostic findings & recommended scope to unlock final invoice generation and completion.</span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 font-medium leading-relaxed flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Prerequisites satisfied. Click <strong>CREATE FINAL INVOICE & COMPLETE JOB</strong> to generate the commercial tax invoice and close this work order.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Commercial Actions Box */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-5 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-3">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">
              Commercial Operations (Pre-Bill & Quick Fix)
            </h2>

            <Link
              to={`/tech/quotations/new?serviceRequestId=${job.id}&returnTo=job`}
              className="w-full py-2.5 px-3 rounded-lg bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-xs active:scale-98"
            >
              <Plus className="h-4 w-4 text-white" />
              <span>Create Commercial Proposal / Pre-Bill</span>
            </Link>

            <Link
              to="/tech/quick-fix"
              className="w-full py-2.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center justify-center space-x-2 transition-colors"
            >
              <Zap className="h-4 w-4 fill-current text-[#E09C47]" />
              <span>Convert to Quick Fix Job</span>
            </Link>
          </div>

          {/* Linked Quotations */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-2.5">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
              <FileText className="h-3.5 w-3.5 text-[#E09C47]" />
              <span>Linked Quotations ({linkedQuotations.length})</span>
            </h3>

            {linkedQuotations.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-2">No quotations created yet (Quotations are optional pre-bills).</p>
            ) : (
              <div className="space-y-2">
                {linkedQuotations.map((q) => (
                  <Link
                    key={q.id}
                    to={`/tech/quotations/${q.id}`}
                    className="block p-3 rounded-lg bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#E09C47] font-mono font-bold">{q.quotationNumber}</span>
                      <span className="text-slate-900">{q.totalAmountAed?.toFixed(2)} AED</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between font-medium">
                      <span>Status: {q.status}</span>
                      <span>{formatUaeDate(q.createdAt)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Linked Invoices */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-2.5">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
              <Receipt className="h-3.5 w-3.5 text-emerald-600" />
              <span>Linked Invoices ({linkedInvoices.length})</span>
            </h3>

            {linkedInvoices.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-2">No invoices issued yet. Invoice is created upon job completion.</p>
            ) : (
              <div className="space-y-2">
                {linkedInvoices.map((inv) => {
                  const amountPaid = inv.amountPaidAed ?? 0;
                  const balanceDue = inv.balanceDueAed ?? Math.max(0, inv.totalAmountAed - amountPaid);
                  const isPaid = inv.status === 3 || String(inv.status).toLowerCase() === 'paid' || balanceDue === 0;
                  const isPartiallyPaid = amountPaid > 0 && balanceDue > 0;

                  return (
                    <div
                      key={inv.id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-emerald-700 font-mono">{inv.invoiceNumber}</span>
                        {isPaid ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">PAID</span>
                        ) : isPartiallyPaid ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">PARTIALLY PAID</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-700 font-bold">UNPAID</span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-[10px] font-mono bg-white p-1.5 rounded border border-slate-100">
                        <div>
                          <span className="text-[9px] text-slate-400 font-sans block">Total</span>
                          <span className="font-bold text-slate-900">{inv.totalAmountAed?.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-emerald-600 font-sans block">Paid</span>
                          <span className="font-bold text-emerald-700">{amountPaid.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-rose-500 font-sans block">Balance</span>
                          <span className="font-bold text-rose-700">{balanceDue.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Diagnosis Modal (Create / Edit) */}
      {diagnosisOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <Stethoscope className="h-4 w-4 text-purple-600" />
                <span>{hasDiagnosis ? 'Edit On-Site Machinery Diagnosis' : 'Log On-Site Machinery Diagnosis'}</span>
              </h3>
              <button
                onClick={() => setDiagnosisOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDiagnosis} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Diagnostic Findings & Root Cause Analysis *
                </label>
                <textarea
                  rows={4}
                  value={diagnosticFindings}
                  onChange={(e) => setDiagnosticFindings(e.target.value)}
                  placeholder="e.g., Boiler heating elements calcified, pressure switch failure causing thermal trip..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#df9f4b]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Recommended Scope of Work / Resolution Plan *
                </label>
                <textarea
                  rows={2}
                  value={recommendedScope}
                  onChange={(e) => setRecommendedScope(e.target.value)}
                  placeholder="e.g., Replace pressure switch, descaling cycle, recalibrate thermostat..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#df9f4b]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Estimated Labor Hours
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  placeholder="e.g. 2.5"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#df9f4b]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDiagnosisOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordDiagnosisMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {recordDiagnosisMutation.isPending ? 'Saving Changes...' : (hasDiagnosis ? 'SAVE CHANGES' : 'Save Diagnosis')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE FINAL INVOICE & COMPLETE JOB MODAL */}
      {completeInvoiceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl text-slate-900 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Receipt className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Create Final Tax Invoice & Complete Service Job
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Finalizes work order {job.referenceCode}, archives equipment service history, and issues the official tax invoice.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCompleteInvoiceOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompleteAndInvoice} className="space-y-4 text-xs">
              {/* Linked Quotation Selector (if quotations exist) */}
              {linkedQuotations.length > 0 && (
                <div className="p-3 bg-amber-500/10 border border-amber-300 rounded-xl space-y-1.5">
                  <label className="block font-bold text-amber-950 text-[10px] uppercase tracking-wider">
                    Commercial Proposal / Pre-Bill Linking (Optional)
                  </label>
                  <select
                    value={selectedQuotationId || ''}
                    onChange={(e) => setSelectedQuotationId(e.target.value ? Number(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-slate-900 text-xs font-medium focus:ring-2 focus:ring-[#df9f4b]"
                  >
                    <option value="">Direct On-Site Calculation (Logged Parts + Labor Charge)</option>
                    {linkedQuotations.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.quotationNumber} — AED {q.totalAmountAed?.toFixed(2)} ({q.items?.length || 0} items)
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-amber-800">
                    Selecting a quotation imports its approved items and marks the quotation as Invoiced upon completion.
                  </p>
                </div>
              )}

              {/* Logged Parts Review */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 text-[10px] uppercase tracking-wider flex items-center space-x-1.5">
                    <Package className="h-3.5 w-3.5 text-slate-500" />
                    <span>Logged Spare Parts On Job Card ({job.requiredParts?.length || 0})</span>
                  </label>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Allocated from Inventory (No Re-deduction)
                  </span>
                </div>

                {job.requiredParts && job.requiredParts.length > 0 ? (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-36 overflow-y-auto bg-slate-50/50">
                    {job.requiredParts.map((p) => (
                      <div key={p.id} className="p-2.5 flex items-center justify-between text-xs">
                        <div className="min-w-0 pr-2">
                          <div className="font-bold text-slate-900 truncate">{p.partName}</div>
                          <div className="text-[10px] font-mono text-slate-500">{p.partNumber} × {p.quantity}</div>
                        </div>
                        <div className="text-right shrink-0 font-mono font-bold text-slate-900">
                          {(p.totalPriceAed ?? p.quantity * p.unitPriceAed).toFixed(2)} AED
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-[11px]">
                    No spare parts logged on this job. Invoice will be generated based on technical labor service charge.
                  </div>
                )}
              </div>

              {/* Commercials: Labor & Discount */}
              {!selectedQuotation && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Labor & Technical Service Charge (AED) *
                    </label>
                    <input
                      type="number"
                      step="10"
                      min="0"
                      value={laborCharge}
                      onChange={(e) => setLaborCharge(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-mono focus:ring-2 focus:ring-emerald-600"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Discount Amount (AED)
                    </label>
                    <input
                      type="number"
                      step="5"
                      min="0"
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-mono focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              )}

              {/* VAT & Payment Terms */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Payment Terms
                  </label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="Immediate Cash">Immediate Cash</option>
                    <option value="Net 30 Days">Net 30 Days</option>
                    <option value="Net 15 Days">Net 15 Days</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Credit Sale">Credit Sale (Commercial Account)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg mt-auto">
                  <div>
                    <span className="font-bold text-slate-900 block text-xs">Apply UAE Standard VAT (5%)</span>
                    <span className="text-[10px] text-slate-500">Federal Tax Authority compliance</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isVatApplied}
                    onChange={(e) => setIsVatApplied(e.target.checked)}
                    className="h-4 w-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Immediate Field Settlement Toggle */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 block text-xs">Collect Immediate Field Payment</span>
                    <span className="text-[10px] text-slate-500">Records instant payment receipt on-site</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPaidImmediate}
                    onChange={(e) => setIsPaidImmediate(e.target.checked)}
                    className="h-4 w-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </div>

                {isPaidImmediate && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1 text-[10px] uppercase">Payment Method</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Credit Card">Credit Card POS</option>
                        <option value="Bank Transfer">Bank Transfer / Cheque</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1 text-[10px] uppercase">Transaction / Reference #</label>
                      <input
                        type="text"
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="e.g. POS-9841 / Receipt #04"
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Completion Notes / Work Summary */}
              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Completion Notes / Work Performed Summary *
                </label>
                <textarea
                  rows={3}
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="Detail all repairs executed, parts installed, pressure & electrical testing results, client signoff..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-600"
                  required
                />
              </div>

              {/* Warranty Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Warranty Duration
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={warrantyDuration}
                    onChange={(e) => setWarrantyDuration(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-slate-900 font-mono text-xs focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Unit
                  </label>
                  <select
                    value={warrantyUnit}
                    onChange={(e) => setWarrantyUnit(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="Days">Days</option>
                    <option value="Months">Months</option>
                    <option value="Years">Years</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Warranty Terms
                  </label>
                  <input
                    type="text"
                    value={warrantyDescription}
                    onChange={(e) => setWarrantyDescription(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {/* Financial Calculation Bar */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Subtotal (Labor + Parts):</span>
                  <span className="font-bold">{grossSubtotal.toFixed(2)} AED</span>
                </div>
                {activeDiscount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount:</span>
                    <span className="font-bold">- {activeDiscount.toFixed(2)} AED</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Subtotal:</span>
                  <span className="font-bold">{taxableSubtotal.toFixed(2)} AED</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>VAT ({isVatApplied ? '5%' : '0%'}):</span>
                  <span className="font-bold">{vatAmount.toFixed(2)} AED</span>
                </div>
                <div className="flex justify-between text-emerald-950 font-extrabold text-sm pt-1 border-t border-emerald-200">
                  <span>Final Invoice Grand Total:</span>
                  <span className="text-emerald-700">{grandTotal.toFixed(2)} AED</span>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCompleteInvoiceOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={completeAndInvoiceMutation.isPending}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black flex items-center space-x-2 disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {completeAndInvoiceMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>CREATING INVOICE & CLOSING...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>GENERATE FINAL INVOICE & CLOSE TICKET</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUCCESS / COMPLETION POPUP MODAL (Quick Fix Style) */}
      {resultData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl text-center">
            <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900">
                Service Job Completed Successfully
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Final tax invoice created and service ticket archived to equipment history.
              </p>
            </div>

            {/* Details Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-left space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Service Ticket:</span>
                <span className="font-mono font-bold text-slate-900">
                  {resultData.serviceRequest.referenceCode}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Final Invoice Number:</span>
                <span className="font-mono font-bold text-emerald-700">
                  {resultData.invoice.invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Grand Total:</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {resultData.invoice.totalAmountAed?.toFixed(2)} AED
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                <span className="text-slate-500 font-medium">Settlement Status:</span>
                <span className={`px-2 py-0.5 rounded font-black text-[10px] uppercase tracking-wider ${
                  resultData.invoice.status === 3 || String(resultData.invoice.status).toLowerCase() === 'paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : resultData.invoice.status === 2 || String(resultData.invoice.status).toLowerCase() === 'partiallypaid'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {resultData.invoice.status === 3 || String(resultData.invoice.status).toLowerCase() === 'paid'
                    ? 'PAID'
                    : resultData.invoice.status === 2 || String(resultData.invoice.status).toLowerCase() === 'partiallypaid'
                    ? 'PARTIALLY PAID'
                    : 'ISSUED / UNPAID'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  handleDownloadPdf(resultData.invoice.id, resultData.invoice.invoiceNumber)
                }
                className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-xs cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Official Invoice PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleWhatsAppCustomer(resultData)}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-xs cursor-pointer"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Customer</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setResultData(null)}
                  className="py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                >
                  View Job Details
                </button>
                <Link
                  to="/tech/jobs"
                  className="py-2.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-xs flex items-center justify-center transition-colors"
                >
                  View All Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
