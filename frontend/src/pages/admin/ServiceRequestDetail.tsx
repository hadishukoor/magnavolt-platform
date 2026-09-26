import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useServiceRequestDetail,
  useAdminOverride,
  useAssignStaff,
  useRecordDiagnosis,
  useSaveAsCustomer,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { useQuotations } from '../../features/quotations/hooks/useQuotations';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { useQuery } from '@tanstack/react-query';
import { staffService } from '../../services/staffService';
import { AdminOverrideAction } from '../../types/serviceRequest.types';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { getPriorityInfo } from '../../utils/priorityUtils';
import { getServiceRequestOperationalInfo } from '../../utils/serviceRequestWorkflowUtils';
import {
  isServiceRequestCompleted,
  isServiceRequestInProgress,
  isServiceRequestQuoted,
  isServiceRequestActive,
} from '../../utils/serviceRequestStatusUtils';
import { ServiceRequestTimeline } from '../../components/common/ServiceRequestTimeline';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { CompleteAndInvoiceModal } from '../../components/technician/CompleteAndInvoiceModal';
import { ServiceRequestHistoryCard } from '../../components/common/ServiceRequestHistoryCard';
import { JobSparePartsSection } from '../../components/technician/JobSparePartsSection';
import { ServiceLocationCard } from '../../components/common/ServiceLocationCard';
import { EditServiceLocationModal } from '../../components/admin/EditServiceLocationModal';
import { EditServiceRequestModal } from '../../components/admin/EditServiceRequestModal';
import { DeleteServiceRequestModal } from '../../components/admin/DeleteServiceRequestModal';
import { ServiceRequestJobInfoCard } from '../../components/common/ServiceRequestJobInfoCard';
import {
  Wrench,
  User,
  Building,
  ArrowLeft,
  FileText,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  CheckCheck,
  FileCheck,
  PauseCircle,
  XCircle,
  Stethoscope,
  Phone,
  Clock,
  Zap,
  Mail,
  Receipt,
  Calendar,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Download,
  Pencil,
  Trash2,
  Lock,
} from 'lucide-react';
import {
  ServiceRequestDto,
  ServiceRequestCompletionResultDto,
} from '../../types/serviceRequest.types';
import { invoiceService } from '../../services/invoiceService';
import { useToastStore } from '../../store/useToastStore';
import {
  formatPreferredVisitDate,
  formatPreferredVisitTime,
  formatPersistedTimestamp,
  formatUaeDateTime,
} from '../../utils/dateUtils';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import {
  isQuotationActive,
  getQuotationStatusShortLabel,
  getQuotationStatusBadgeConfig,
} from '../../utils/quotationStatusUtils';

function buildTechnicianWhatsAppUrl(sr: ServiceRequestDto): string | null {
  if (!sr.assignedStaffPhone) return null;

  const phone = sr.assignedStaffPhone.replace(/[^\d]/g, '');
  if (!phone) return null;

  const lines: string[] = [];
  lines.push('MAGNAVOLT SERVICE ASSIGNMENT');
  lines.push('');
  lines.push(`Service Request: ${sr.referenceCode}`);
  lines.push('');
  lines.push(`Dear ${sr.assignedStaffName || 'Technician'},`);
  lines.push('');
  lines.push('You have been assigned a service request.');
  lines.push('');

  const customerOrSite = sr.companyName ? `${sr.companyName} (${sr.customerName})` : sr.customerName;
  if (customerOrSite) {
    lines.push('Customer / Site:');
    lines.push(customerOrSite);
    lines.push('');
  }

  if (sr.serviceLocation) {
    lines.push('Location:');
    lines.push(sr.serviceLocation);
    lines.push('');
  }

  if (sr.problemDescription) {
    lines.push('Issue:');
    lines.push(sr.problemDescription.trim());
    lines.push('');
  }

  const priorityInfo = getPriorityInfo(sr.priority);

  lines.push('Priority:');
  lines.push(`${priorityInfo.label} PRIORITY — ${priorityInfo.fullDescription}`);
  lines.push('');

  if (sr.preferredVisitDate) {
    const visitDate = formatPreferredVisitDate(sr.preferredVisitDate);
    const visitTime = formatPreferredVisitTime(sr.preferredVisitDate);
    lines.push('Preferred Visit:');
    lines.push(`${visitDate}${visitTime.hasTime ? ` · ${visitTime.timeText}` : ''}`);
    lines.push('');
  }

  if (sr.equipmentSummary) {
    lines.push('Equipment:');
    lines.push(sr.equipmentSummary);
    lines.push('');
  }

  lines.push('Please review the service request and proceed with the required inspection.');
  lines.push('');
  lines.push('MAGNAVOLT Technical Services L.L.C - S.P.C');

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}

export function ServiceRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const requestId = Number(id);
  const navigate = useNavigate();

  const { data: request, isLoading, isError } = useServiceRequestDetail(requestId);
  const { data: staffList } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffService.getAll(true),
  });

  const { data: allQuotations } = useQuotations();
  const { data: allInvoices } = useInvoices();

  const assignMutation = useAssignStaff();
  const diagnosisMutation = useRecordDiagnosis();
  const adminOverrideMutation = useAdminOverride();
  const saveAsCustomerMutation = useSaveAsCustomer();

  const linkedQuotations = useMemo(() => {
    return (allQuotations || [])
      .filter((q) => q.serviceRequestId === Number(id))
      .sort((a, b) => b.id - a.id);
  }, [allQuotations, id]);

  // Active quotation (latest valid revision) vs historical superseded revisions
  const activeQuotation = useMemo(() => {
    if (linkedQuotations.length === 0) return null;
    return (
      linkedQuotations.find((q) => isQuotationActive(q.status)) || linkedQuotations[0]
    );
  }, [linkedQuotations]);

  const supersededRevisions = useMemo(() => {
    if (!activeQuotation) return [];
    return linkedQuotations.filter((q) => q.id !== activeQuotation.id);
  }, [linkedQuotations, activeQuotation]);

  const linkedInvoices = useMemo(() => {
    return (allInvoices || []).filter(
      (inv) =>
        inv.serviceRequestId === Number(id) ||
        linkedQuotations.some((q) => q.quotationNumber === inv.quotationNumber)
    );
  }, [allInvoices, id, linkedQuotations]);

  const isQuickFix = useMemo(() => {
    return String(request?.serviceType || '').toLowerCase() === 'quickfix' || String(request?.serviceType) === '2';
  }, [request?.serviceType]);

  const hasActiveQuotation = useMemo(() => {
    if (!activeQuotation) return false;
    return isQuotationActive(activeQuotation.status);
  }, [activeQuotation]);

  const isCompleted = isServiceRequestCompleted(request?.status);
  const isWorkOrQuoted = Boolean(
    request && (isServiceRequestInProgress(request.status) || isServiceRequestQuoted(request.status) || Boolean(request.diagnosticFindings))
  );

  const canCompleteService = useMemo(() => {
    if (!request || isCompleted || !request.assignedStaffMemberId || !isWorkOrQuoted) {
      return false;
    }
    if (isQuickFix) {
      return true;
    }
    return hasActiveQuotation;
  }, [request, isCompleted, isWorkOrQuoted, isQuickFix, hasActiveQuotation]);

  // Revision History Accordion State
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);

  // Admin Override Modal State
  const [isAdminOverrideOpen, setIsAdminOverrideOpen] = useState(false);
  const [overrideAction, setOverrideAction] = useState<AdminOverrideAction>(AdminOverrideAction.ForceWorkInProgress);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideConfirmed, setOverrideConfirmed] = useState(false);
  const [overrideDiagnosisFindings, setOverrideDiagnosisFindings] = useState('');
  const [overrideEstimatedLaborHours, setOverrideEstimatedLaborHours] = useState('2.5');
  const [overrideRecommendedScope, setOverrideRecommendedScope] = useState('');

  // Assign Modal State
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<number>(0);

  // Diagnosis Modal State (Normal Workflow)
  const [isDiagnosisOpen, setIsDiagnosisOpen] = useState(false);
  const [diagnosticFindings, setDiagnosticFindings] = useState('');
  const [recommendedScope, setRecommendedScope] = useState('');
  const [estimatedLaborHours, setEstimatedLaborHours] = useState('2.5');

  // Authoritative Complete & Invoice Modal State
  const { addToast } = useToastStore();
  const [isCompleteAndInvoiceOpen, setIsCompleteAndInvoiceOpen] = useState(false);
  const [resultData, setResultData] = useState<ServiceRequestCompletionResultDto | null>(null);

  const handleDownloadPdf = async (invoiceId: number, invNumber: string) => {
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: 'Rendering official tax invoice document...' });
      const blob = await invoiceService.downloadPdf(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `TaxInvoice-${invNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download tax invoice PDF.' });
    }
  };

  const handleWhatsAppCustomer = async (res: ServiceRequestCompletionResultDto) => {
    try {
      const resp = await invoiceService.getWhatsAppUrl(res.invoice.id);
      if (resp?.whatsAppUrl) {
        window.open(resp.whatsAppUrl, '_blank');
      } else {
        addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
      }
    } catch {
      addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
    }
  };

  const [isEditLocationOpen, setIsEditLocationOpen] = useState(false);
  const [isEditDetailsOpen, setIsEditDetailsOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const getServiceTypeBadge = (type?: any) => {
    const t = String(type || '').toLowerCase();
    if (t === 'quickfix' || t === '2') {
      return <QuickFixBadge size="sm" />;
    }
    return (
      <div className="inline-flex items-center space-x-1.5 bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide">
        <Wrench className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        <span>Standard Service</span>
      </div>
    );
  };

  const getOperationalStatusBadge = (opInfo: any) => {
    const renderStatusIcon = () => {
      switch (opInfo.stageKey) {
        case 'Completed':
          return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
        case 'Cancelled':
          return <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />;
        case 'OnHold':
          return <PauseCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
        case 'QuickFixDirect':
          return <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600 shrink-0" />;
        case 'QuotationApproved':
          return <CheckCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
        case 'QuotationCreated':
          return <FileText className="w-3.5 h-3.5 text-purple-600 shrink-0" />;
        case 'DiagnosisCompleted':
          return <FileCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />;
        case 'WorkInProgress':
          return <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
        case 'TechnicianAssigned':
          return <UserCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
        case 'AwaitingTechnician':
        default:
          return <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
      }
    };

    return (
      <div
        className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide border ${opInfo.badgeClass}`}
      >
        {renderStatusIcon()}
        <span>{opInfo.badgeText}</span>
      </div>
    );
  };

  const handleDiagnosisSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !diagnosticFindings.trim() || !recommendedScope.trim()) return;

    await diagnosisMutation.mutateAsync({
      id: request.id,
      data: {
        diagnosticFindings: diagnosticFindings.trim(),
        recommendedScope: recommendedScope.trim(),
        estimatedLaborHours: Number(estimatedLaborHours) || 1.0,
      },
    });

    setIsDiagnosisOpen(false);
  };

  const handleAdminOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !overrideReason.trim() || !overrideConfirmed) return;

    await adminOverrideMutation.mutateAsync({
      id: request.id,
      data: {
        action: Number(overrideAction),
        overrideReason: overrideReason.trim(),
        confirmed: overrideConfirmed,
        diagnosticFindings: overrideAction === AdminOverrideAction.RecordDiagnosis ? overrideDiagnosisFindings.trim() : undefined,
        estimatedLaborHours: overrideAction === AdminOverrideAction.RecordDiagnosis ? Number(overrideEstimatedLaborHours) || 1.0 : undefined,
        recommendedScope: overrideAction === AdminOverrideAction.RecordDiagnosis ? overrideRecommendedScope.trim() : undefined,
      },
    });

    setIsAdminOverrideOpen(false);
    setOverrideReason('');
    setOverrideConfirmed(false);
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !selectedStaffId) return;
    await assignMutation.mutateAsync({
      id: request.id,
      data: { staffMemberId: Number(selectedStaffId) },
    });
    setIsAssignOpen(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Service Request Ledger" />
        <Card className="border-red-200 bg-red-50 text-center p-8">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-500 mb-2" />
          <p className="font-bold text-red-900 text-sm">Service Request Ticket Not Found</p>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/servicerequests')} className="mt-4">
            Back to Requests
          </Button>
        </Card>
      </div>
    );
  }

  const operationalInfo = getServiceRequestOperationalInfo(request, allQuotations, allInvoices);

  const primaryInvoice = linkedInvoices.length > 0 ? linkedInvoices[0] : null;
  const hasQuotation = Boolean(activeQuotation) || (allQuotations?.some((q) => q.serviceRequestId === requestId) ?? false) || Boolean(request?.primaryQuotationId) || Boolean(request?.hasQuotation);
  const hasInvoice = Boolean(primaryInvoice) || (allInvoices?.some((i) => i.serviceRequestId === requestId) ?? false) || Boolean(request?.primaryInvoiceId) || Boolean(request?.hasInvoice);
  const isCommerciallyLocked = hasQuotation || hasInvoice;
  const lockReason = hasInvoice
    ? 'Service details are locked because a final tax invoice has already been generated.'
    : hasQuotation
    ? 'Service details are locked because a commercial quotation has already been created.'
    : '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title={`Ticket ${request.referenceCode}`}
        subtitle={`Logged on ${formatUaeDateTime(request.createdAt)} for ${request.customerName}`}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {!isCommerciallyLocked ? (
              <>
                <Button
                  size="sm"
                  onClick={() => setIsEditDetailsOpen(true)}
                  className="text-xs bg-brand-orange hover:bg-[#CD832A] text-white font-bold h-9 min-h-[36px]"
                  title="Edit Core Service Request Details"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Service Details
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsDeleteOpen(true)}
                  className="text-xs border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-900 bg-white font-bold h-9 min-h-[36px]"
                  title="Permanently Delete Unquoted Service Card"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1 text-rose-600" /> Delete Card
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                disabled
                className="text-xs opacity-60 cursor-not-allowed bg-slate-100 text-slate-500 border border-slate-200 font-bold h-9 min-h-[36px]"
                title={lockReason}
              >
                <Lock className="h-3.5 w-3.5 mr-1 text-slate-400" /> Details Locked
              </Button>
            )}
            {activeQuotation ? (
              <Link to={`/admin/quotations/${activeQuotation.id}`}>
                <Button size="sm" variant="outline" className="text-xs border border-brand-orange text-brand-orange hover:bg-orange-50 bg-white font-bold h-9 min-h-[36px]">
                  <FileText className="h-3.5 w-3.5 mr-1 text-brand-orange" /> Quotation ({activeQuotation.quotationNumber}){supersededRevisions.length > 0 ? ` • v${supersededRevisions.length + 1}` : ''}
                </Button>
              </Link>
            ) : (
              <Link to={`/admin/quotations?serviceRequestId=${request.id}`}>
                <Button size="sm" variant="outline" className="text-xs border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium h-9 min-h-[36px]">
                  <FileText className="h-3.5 w-3.5 mr-1 text-slate-500" /> Quotation (None)
                </Button>
              </Link>
            )}
            <Button
              id="btn-admin-override"
              size="sm"
              variant="outline"
              onClick={() => setIsAdminOverrideOpen(true)}
              className="text-xs border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 font-bold h-9 min-h-[36px]"
            >
              <ShieldAlert className="h-3.5 w-3.5 mr-1 text-slate-500" /> Admin Override
            </Button>
          </div>
        }
      />

      {/* Navigation Breadcrumb & Meta Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/admin/servicerequests"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back to Service Requests Ledger
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {getServiceTypeBadge(request.serviceType)}
          <PriorityBadge priority={request.priority} size="sm" />
          {getOperationalStatusBadge(operationalInfo)}
        </div>
      </div>

      {/* EDIT LOCKING BANNER (If Quotation or Invoice Exists) */}
      {isCommerciallyLocked && (
        <div className="p-3 bg-slate-50/90 border border-slate-200 rounded-xl flex items-start space-x-3 text-xs text-slate-700">
          <Lock className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-slate-900 block">Commercial Integrity Lock</span>
            <p className="text-slate-600 leading-relaxed">
              {hasInvoice
                ? `Service details and deletion are permanently locked because final tax invoice (${primaryInvoice?.invoiceNumber || request.primaryInvoiceNumber || 'INV'}) has already been issued.`
                : `Service details and deletion are locked because commercial quotation (${activeQuotation?.quotationNumber || request.primaryQuotationNumber || 'QT'}) has been created for this ticket.`}
            </p>
          </div>
        </div>
      )}

      {/* QUICK FIX BANNER (If Quick Fix Direct Service) */}
      {(String(request.serviceType).toLowerCase() === 'quickfix' || String(request.serviceType) === '2') && (
        <Card className="border-amber-300 bg-amber-500/10 shadow-xs">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-amber-500 text-white rounded-lg flex items-center justify-center shrink-0 font-black">
                <Zap className="w-5 h-5 fill-current text-white" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase">
                  Quick Fix Direct Service Execution
                </h4>
                <p className="text-xs text-slate-600">
                  This work order was processed as an emergency field repair with direct invoice generation and immediate settlement.
                </p>
              </div>
            </div>
            {linkedInvoices.length > 0 && (
              <Link
                to={{
                  pathname: `/admin/invoices/${linkedInvoices[0].id}`,
                  search: `?returnTo=serviceRequest&serviceRequestId=${request.id}`,
                }}
                state={{
                  from: `/admin/servicerequests/${request.id}`,
                  serviceRequestId: request.id,
                  serviceRequestReference: request.referenceCode,
                  originLabel: 'Back to Service Request',
                }}
              >
                <button
                  type="button"
                  className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold py-2 px-4 rounded-md shadow-xs flex items-center space-x-2 text-xs uppercase tracking-wide cursor-pointer transition-all shrink-0"
                >
                  <Receipt className="w-4 h-4 text-white shrink-0" />
                  <span>VIEW QUICK FIX INVOICE #{linkedInvoices[0].invoiceNumber}</span>
                </button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}

      {/* WHAT HAPPENS NEXT: HUMAN-READABLE OPERATIONAL BANNER */}
      {/* OPERATIONAL STATUS & ACTION BAR */}
      {/* WHAT HAPPENS NEXT: HUMAN-READABLE OPERATIONAL BANNER */}
      {/* OPERATIONAL STATUS & ACTION BAR */}
      <div className={`rounded-xl shadow-xs border ${operationalInfo.badgeBorderClass} bg-slate-50/50 p-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-purple-50 border border-purple-200 rounded-lg flex items-center justify-center text-purple-700 shrink-0 font-extrabold shadow-2xs">
              <Stethoscope className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 font-mono">
                  CURRENT OPERATIONAL STAGE:
                </span>
                <span className={`inline-block w-2 h-2 rounded-full ${operationalInfo.badgeDotClass}`} />
                <span className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-tight">
                  {operationalInfo.stageName}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 font-medium leading-relaxed">
                {operationalInfo.nextActionDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
            {/* Primary Action Buttons */}
            {!isCompleted && !request.assignedStaffMemberId && (
              <Button
                size="sm"
                onClick={() => setIsAssignOpen(true)}
                className="w-full sm:w-auto min-h-[38px] justify-center bg-brand-orange hover:bg-[#CD832A] text-white font-bold text-xs uppercase tracking-wider px-4 rounded-md shadow-sm border-none flex items-center"
              >
                <UserCheck className="w-4 h-4 mr-1.5 text-white" />
                ASSIGN TECHNICIAN
              </Button>
            )}

            {!isCompleted && request.assignedStaffMemberId && !request.diagnosticFindings && (
              <Button
                size="sm"
                onClick={() => setIsDiagnosisOpen(true)}
                className="w-full sm:w-auto min-h-[38px] justify-center bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase tracking-wider px-4 rounded-md shadow-sm border-none cursor-pointer flex items-center"
              >
                <Stethoscope className="w-4 h-4 mr-1.5 text-white" />
                RECORD DIAGNOSTIC FINDINGS
              </Button>
            )}

            {!isCompleted && request.diagnosticFindings && !activeQuotation && !isQuickFix && (
              <Link
                to={{
                  pathname: '/admin/quotations/new',
                  search: `?serviceRequestId=${request.id}&returnTo=serviceRequest`,
                }}
                state={{
                  from: `/admin/servicerequests/${request.id}`,
                  serviceRequestId: request.id,
                  serviceRequestReference: request.referenceCode,
                  originLabel: 'Back to Service Request',
                }}
                className="w-full sm:w-auto block"
              >
                <Button
                  size="sm"
                  className="w-full sm:w-auto min-h-[38px] justify-center bg-brand-orange hover:bg-[#CD832A] text-white font-bold text-xs uppercase tracking-wider px-4 rounded-md shadow-sm border-none cursor-pointer flex items-center"
                >
                  <FileText className="w-4 h-4 mr-1.5 text-white" />
                  CREATE SERVICE QUOTATION ➔
                </Button>
              </Link>
            )}

            {activeQuotation && (
              <Link to={`/admin/quotations/${activeQuotation.id}`} className="w-full sm:w-auto block">
                <Button
                  size="sm"
                  className="w-full sm:w-auto min-h-[38px] justify-center bg-brand-orange hover:opacity-90 text-white font-bold text-xs uppercase px-4 rounded-md shadow-xs border-none cursor-pointer flex items-center"
                >
                  <FileText className="w-4 h-4 mr-1.5 text-white shrink-0" />
                  <span>VIEW QUOTATION ({activeQuotation.quotationNumber} • {getQuotationStatusShortLabel(activeQuotation.status).toUpperCase()}){supersededRevisions.length > 0 ? ` [v${supersededRevisions.length + 1}]` : ''}</span>
                </Button>
              </Link>
            )}

            {isCompleted && linkedInvoices.length > 0 && (
              <Link
                to={{
                  pathname: `/admin/invoices/${linkedInvoices[0].id}`,
                  search: `?returnTo=serviceRequest&serviceRequestId=${request.id}`,
                }}
                state={{
                  from: `/admin/servicerequests/${request.id}`,
                  serviceRequestId: request.id,
                  serviceRequestReference: request.referenceCode,
                  originLabel: 'Back to Service Request',
                }}
                className="w-full sm:w-auto block"
              >
                <Button
                  size="sm"
                  className="w-full sm:w-auto min-h-[38px] justify-center bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider px-4 rounded-md shadow-sm flex items-center"
                >
                  <Receipt className="w-4 h-4 mr-1.5 text-white shrink-0" />
                  <span>VIEW TAX INVOICE #{linkedInvoices[0].invoiceNumber}</span>
                </Button>
              </Link>
            )}

            {/* Authoritative Final Invoice & Complete Job Button (Requires Approved Quotation for Normal Service) */}
            {canCompleteService && (
              <Button
                size="sm"
                onClick={() => setIsCompleteAndInvoiceOpen(true)}
                className="w-full sm:w-auto min-h-[38px] justify-center bg-brand-orange hover:bg-[#CD832A] text-white font-bold text-xs uppercase tracking-wider px-4 rounded-md shadow-sm border-none flex items-center"
              >
                <Receipt className="w-4 h-4 mr-1.5 text-white shrink-0" />
                <span>GENERATE FINAL INVOICE & COMPLETE JOB ➔</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 7-STEP OPERATIONAL TIMELINE */}
      <ServiceRequestTimeline steps={operationalInfo.timelineSteps} />

      {/* Main Grid: Consolidated Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Consolidated Work Order Card (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Consolidated Container (De-Boxed) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
            {/* Section 1: Diagnostic Findings (If Present) */}
            {request.diagnosticFindings && (
              <div className="p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-100/60 sm:border-none pb-3 sm:pb-0">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700 shrink-0">
                        <Stethoscope className="h-4 w-4" />
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-slate-900">
                        On-Site Diagnostic Findings
                      </h2>
                    </div>
                    {request.diagnosedAt && (
                      <p className="text-xs text-slate-500 font-mono pl-7 sm:pl-0 sm:hidden">
                        Recorded: {formatPersistedTimestamp(request.diagnosedAt, true)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                    {request.diagnosedAt && (
                      <span className="text-xs text-slate-500 hidden sm:inline-block font-mono">
                        Recorded: {formatPersistedTimestamp(request.diagnosedAt, true)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDiagnosticFindings(request.diagnosticFindings || '');
                        setRecommendedScope(request.recommendedScope || '');
                        setEstimatedLaborHours(String(request.estimatedLaborHours || '2.5'));
                        setIsDiagnosisOpen(true);
                      }}
                      className="w-full sm:w-auto px-3.5 py-2 sm:py-1 bg-purple-50 border border-purple-200 hover:bg-purple-100 text-purple-800 text-xs font-bold rounded-md transition-colors shadow-2xs cursor-pointer flex items-center justify-center space-x-1.5 min-h-[34px] sm:min-h-0"
                    >
                      <Stethoscope className="w-3.5 h-3.5 text-purple-600 mr-1" />
                      <span>Edit Diagnosis</span>
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1 font-mono">
                    Root Cause & Diagnostic Findings
                  </span>
                  <p className="text-sm text-slate-900 leading-relaxed font-sans font-medium break-words">
                    {request.diagnosticFindings}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1 font-mono">
                      Recommended Work Scope & Parts
                    </span>
                    <p className="text-sm text-slate-900 font-medium break-words">
                      {request.recommendedScope || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1 font-mono">
                      Estimated Technician Labor Hours
                    </span>
                    <div className="text-sm text-slate-900 font-bold flex items-center mt-0.5">
                      <Clock className="w-4 h-4 mr-1.5 text-emerald-600" />
                      {request.estimatedLaborHours ? `${request.estimatedLaborHours} Hours` : 'TBD'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Section 2: Structured Job Information & Reported Problem */}
            <div className="p-0 border-b border-slate-100">
              <ServiceRequestJobInfoCard
                request={request}
                title="Job Ticket Problem Description & Equipment Details"
                className="border-0 shadow-none rounded-none"
                showLocation={false}
                showSchedule={false}
                onEdit={() => setIsEditDetailsOpen(true)}
                canEdit={!isCommerciallyLocked}
                isLocked={isCommerciallyLocked}
                lockReason={lockReason}
                visitScheduleNode={
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-100">
                    <div>
                      <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                        <Calendar className="h-3.5 w-3.5 text-brand-orange shrink-0" />
                        <span>Preferred Visit Date</span>
                      </span>
                      <p className="text-sm font-medium text-slate-900">
                        {formatPreferredVisitDate(request.preferredVisitDate)}
                      </p>
                    </div>
                    <div>
                      <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>Scheduled Visit Time</span>
                      </span>
                      <p className="text-sm font-medium text-slate-900">
                        {formatPreferredVisitTime(request.preferredVisitDate).timeText}
                      </p>
                    </div>
                    <div>
                      <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                        <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>Ticket Created</span>
                      </span>
                      <p className="text-sm font-medium text-slate-700">
                        {formatPersistedTimestamp(request.createdAt, true)}
                      </p>
                    </div>
                  </div>
                }
              />
            </div>

            {/* Section 4: Submitted Fault Attachments & Documents */}
            <div className="p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-slate-500" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Submitted Fault Attachments & Documents
                  </h2>
                </div>
                {request.attachments && request.attachments.length > 0 && (
                  <span className="text-[10px] font-mono text-slate-500 font-semibold bg-slate-100 px-2 py-0.5 rounded">
                    {request.attachments.length} File{request.attachments.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>
              {request.attachments && request.attachments.length > 0 ? (
                <div className="space-y-1.5">
                  {request.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 block truncate">{att.originalFileName}</span>
                        <span className="text-[11px] text-slate-500 font-mono">{(att.fileSize / 1024).toFixed(1)} KB • Uploaded {formatPersistedTimestamp(att.createdAt, false)}</span>
                      </div>
                      <a
                        href={`/api/servicerequests/${request.id}/attachments/${att.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full sm:w-auto text-center px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-md transition-colors inline-block shadow-2xs shrink-0"
                      >
                        View / Download
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-slate-50 border border-dashed border-slate-300 rounded-lg">
                  <div className="flex items-center space-x-2 text-slate-500 text-xs font-medium">
                    <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="leading-snug">No attachments submitted for this service ticket.</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 self-end sm:self-auto">0 Files</span>
                </div>
              )}
            </div>
          </div>

          {/* Spare Parts Section */}
          <JobSparePartsSection job={request} />

          {/* Activity & Audit Trail History */}
          <ServiceRequestHistoryCard serviceRequestId={requestId} />
        </div>

        {/* Right Column: Customer & Facility Cards (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Customer & Facility Information Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building className="h-4 w-4 text-brand-orange" />
                <h3 className="text-sm font-bold text-slate-900">Customer & Facility Info</h3>
              </div>
              {request.customerId ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                  Account #{request.customerId}
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  Phone / WhatsApp Enquiry
                </span>
              )}
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Business / Company</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{request.companyName || request.businessName || 'Direct Phone Client'}</p>
              </div>

              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Contact Person</span>
                <p className="font-semibold text-slate-900 text-xs mt-0.5 flex items-center">
                  <User className="h-3.5 w-3.5 mr-1 text-slate-400" />
                  {request.contactPerson || request.customerName}
                </p>
              </div>

              <div>
                <ServiceLocationCard
                  locationName={request.locationName}
                  serviceAddress={request.serviceAddress || request.serviceLocation}
                  locationArea={request.locationArea}
                  landmarkNotes={request.landmarkNotes}
                  mapUrl={request.mapUrl}
                  latitude={request.latitude}
                  longitude={request.longitude}
                  showAuditBadge={true}
                  creationSource={request.creationSource}
                  createdByName={request.createdByName}
                  onEdit={() => setIsEditLocationOpen(true)}
                />
              </div>

              {request.customerPhone && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block font-mono">Direct Contact</span>
                  <p className="font-bold text-slate-900 text-xs">{request.customerPhone}</p>
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full pt-1">
                    <a
                      href={`tel:${request.customerPhone.replace(/[^\d+]/g, '')}`}
                      className="w-full py-2.5 px-3 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-2xs cursor-pointer min-h-[38px]"
                    >
                      <Phone className="h-4 w-4 text-blue-600 shrink-0" />
                      <span className="truncate">Call Client</span>
                    </a>
                    <a
                      href={`https://wa.me/${(request.whatsAppNumber || request.customerPhone).replace(/[^\d]/g, '')}?text=Hello%20${encodeURIComponent(request.contactPerson || request.customerName)},%20this%20is%20MAGNAVOLT%20Technical%20Services%20regarding%20work%20order%20${encodeURIComponent(request.referenceCode)}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-3 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-2xs cursor-pointer min-h-[38px]"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#25D366] shrink-0" />
                      <span className="truncate">WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              {request.customerEmail && (
                <div>
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block font-mono">Email</span>
                  <a
                    href={`mailto:${request.customerEmail}`}
                    className="text-blue-600 hover:underline text-xs flex items-center space-x-1 mt-0.5 font-medium break-all"
                  >
                    <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                    <span>{request.customerEmail}</span>
                  </a>
                </div>
              )}

              {!request.customerId && (
                <div className="pt-3 border-t border-slate-100 bg-slate-50 p-3 sm:p-3.5 rounded-lg space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">CRM Promotion</span>
                      <span className="text-[11px] text-slate-500">Save caller as reusable account</span>
                    </div>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => saveAsCustomerMutation.mutate(request.id)}
                      isLoading={saveAsCustomerMutation.isPending}
                      className="w-full sm:w-auto border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shrink-0 shadow-2xs min-h-[32px] justify-center"
                    >
                      <Building className="h-3 w-3 mr-1 text-brand-orange" />
                      Save as Customer
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Commercial & Accounting Traceability Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center space-x-2">
              <Receipt className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Commercial Traceability</h3>
            </div>
            <div className="p-5 space-y-3 text-xs">
              {/* Linked Quotations */}
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1.5">
                  SERVICE QUOTATION
                </span>
                {activeQuotation ? (
                  <div className="space-y-2">
                    {/* Active Quotation Card */}
                    <Link
                      to={{
                        pathname: `/admin/quotations/${activeQuotation.id}`,
                        search: `?returnTo=serviceRequest&serviceRequestId=${request.id}`,
                      }}
                      state={{
                        from: `/admin/servicerequests/${request.id}`,
                        serviceRequestId: request.id,
                        serviceRequestReference: request.referenceCode,
                        originLabel: 'Back to Service Request',
                      }}
                      className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-mono font-bold text-slate-900 text-xs block">
                            {activeQuotation.quotationNumber}
                          </span>
                          {supersededRevisions.length > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-mono text-[10px] font-bold">
                              REV {supersededRevisions.length}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold text-slate-700 font-mono">
                          {activeQuotation.totalAmountAed.toFixed(2)} AED
                        </span>
                      </div>
                      {(() => {
                        const badge = getQuotationStatusBadgeConfig(activeQuotation.status);
                        return (
                          <Badge variant={badge.variant}>
                            {badge.label.toUpperCase()}
                          </Badge>
                        );
                      })()}
                    </Link>

                    {/* Superseded Revisions Accordion */}
                    {supersededRevisions.length > 0 && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setShowRevisionHistory(!showRevisionHistory)}
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1 cursor-pointer py-1"
                        >
                          <span>Revision History ({supersededRevisions.length})</span>
                          {showRevisionHistory ? (
                            <ChevronUp className="h-3 w-3 text-slate-500" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-slate-500" />
                          )}
                        </button>

                        {showRevisionHistory && (
                          <div className="mt-1 pl-2 border-l-2 border-slate-200 space-y-1.5">
                            {supersededRevisions.map((rev) => (
                              <Link
                                key={rev.id}
                                to={{
                                  pathname: `/admin/quotations/${rev.id}`,
                                  search: `?returnTo=serviceRequest&serviceRequestId=${request.id}`,
                                }}
                                state={{
                                  from: `/admin/servicerequests/${request.id}`,
                                  serviceRequestId: request.id,
                                  serviceRequestReference: request.referenceCode,
                                  originLabel: 'Back to Service Request',
                                }}
                                className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 text-xs transition-colors"
                              >
                                <div>
                                  <span className="font-mono text-slate-600 font-medium block">
                                    {rev.quotationNumber}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    {rev.totalAmountAed.toFixed(2)} AED
                                  </span>
                                </div>
                                <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">
                                  Superseded
                                </span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400 italic">No quotation issued yet.</p>
                    {isServiceRequestActive(request.status) && (
                      <Link
                        to={{
                          pathname: '/admin/quotations/new',
                          search: `?serviceRequestId=${request.id}&returnTo=serviceRequest`,
                        }}
                        state={{
                          from: `/admin/servicerequests/${request.id}`,
                          serviceRequestId: request.id,
                          serviceRequestReference: request.referenceCode,
                          originLabel: 'Back to Service Request',
                        }}
                        className="block"
                      >
                        <Button
                          size="xs"
                          className="w-full bg-brand-orange hover:bg-[#CD832A] text-white font-bold uppercase tracking-wider text-xs py-2 rounded-md shadow-sm border-none cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <FileText className="w-3.5 h-3.5 text-white" />
                          <span>Create Service Quotation</span>
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {/* Linked Invoices */}
              <div className="pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1">
                  FINANCIAL INVOICES ({linkedInvoices.length})
                </span>
                {linkedInvoices.length > 0 ? (
                  <div className="space-y-2">
                    {linkedInvoices.map((inv) => {
                      const amountPaid = inv.amountPaidAed ?? 0;
                      const balanceDue = inv.balanceDueAed ?? Math.max(0, inv.totalAmountAed - amountPaid);
                      const isPaid = inv.status === 3 || String(inv.status).toLowerCase() === 'paid' || balanceDue === 0;
                      const isPartiallyPaid = amountPaid > 0 && balanceDue > 0;

                      return (
                        <div key={inv.id} className="bg-slate-50 rounded-lg p-3 border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <Link
                              to={{
                                pathname: `/admin/invoices/${inv.id}`,
                                search: `?returnTo=serviceRequest&serviceRequestId=${request.id}`,
                              }}
                              state={{
                                from: `/admin/servicerequests/${request.id}`,
                                serviceRequestId: request.id,
                                serviceRequestReference: request.referenceCode,
                                originLabel: 'Back to Service Request',
                              }}
                              className="font-bold text-slate-900 text-xs hover:text-brand-orange underline"
                            >
                              {inv.invoiceNumber}
                            </Link>
                            {isPaid ? (
                              <Badge variant="success">PAID</Badge>
                            ) : isPartiallyPaid ? (
                              <Badge variant="warning" className="bg-amber-100 text-amber-900 border-amber-300">PARTIALLY PAID</Badge>
                            ) : (
                              <Badge variant="neutral">ISSUED / UNPAID</Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-xs bg-white p-2 rounded border border-slate-100 text-center">
                            <div className="min-w-0">
                              <span className="text-[10px] text-slate-400 block uppercase font-bold truncate">Total</span>
                              <span className="font-bold text-slate-900 truncate block font-mono text-[11px] sm:text-xs">{inv.totalAmountAed.toFixed(2)}</span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] text-emerald-600 block uppercase font-bold truncate">Paid</span>
                              <span className="font-bold text-emerald-700 truncate block font-mono text-[11px] sm:text-xs">{amountPaid.toFixed(2)}</span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] text-rose-500 block uppercase font-bold truncate">Balance</span>
                              <span className="font-bold text-rose-700 truncate block font-mono text-[11px] sm:text-xs">{balanceDue.toFixed(2)}</span>
                            </div>
                          </div>
                          <div className="flex justify-end pt-0.5">
                            <Link
                              to={{
                                pathname: `/admin/invoices/${inv.id}`,
                                search: `?returnTo=serviceRequest&serviceRequestId=${request.id}`,
                              }}
                              state={{
                                from: `/admin/servicerequests/${request.id}`,
                                serviceRequestId: request.id,
                                serviceRequestReference: request.referenceCode,
                                originLabel: 'Back to Service Request',
                              }}
                              className="w-full sm:w-auto"
                            >
                              <Button size="xs" variant="outline" className="w-full sm:w-auto text-xs min-h-[30px] py-1 px-3 bg-white border-slate-300 text-slate-700 hover:bg-slate-50 shadow-2xs justify-center">
                                View Invoice ➔
                              </Button>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No invoices issued yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Assigned Technician Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-brand-orange" />
                <h3 className="text-sm font-bold text-slate-900">Assigned Technician</h3>
              </div>
              <Button size="xs" variant="ghost" onClick={() => setIsAssignOpen(true)} className="text-xs font-bold text-brand-orange uppercase">
                {request.assignedStaffName ? 'Change' : 'Assign'}
              </Button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              {request.assignedStaffName ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block font-mono">
                      TECHNICIAN ASSIGNED
                    </span>
                    <p className="font-bold text-slate-900 text-sm mt-0.5">{request.assignedStaffName}</p>
                    {request.assignedStaffPhone ? (
                      <p className="text-slate-600 text-xs mt-0.5 flex items-center space-x-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{request.assignedStaffPhone}</span>
                      </p>
                    ) : (
                      <p className="text-slate-500 text-xs mt-1.5 bg-slate-50 border border-slate-200 p-2 rounded">
                        Technician contact number unavailable.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
                    {request.assignedStaffPhone ? (
                      <>
                        <a
                          href={`tel:${request.assignedStaffPhone.replace(/[^\d+]/g, '')}`}
                          className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-lg transition-all shadow-2xs min-h-[38px]"
                        >
                          <Phone className="w-3.5 h-3.5 mr-1.5 text-blue-600 shrink-0" />
                          <span>Call Technician</span>
                        </a>

                        <a
                          href={buildTechnicianWhatsAppUrl(request) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-lg transition-all shadow-2xs min-h-[38px]"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5 mr-1.5 text-[#25D366] shrink-0" />
                          <span>Send Work Details</span>
                        </a>
                      </>
                    ) : (
                      <div className="w-full text-center p-2 bg-slate-50 border border-slate-200 rounded text-slate-400 text-xs font-semibold">
                        No phone number registered for technician.
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 space-y-2">
                  <p className="text-xs text-slate-400 italic">No technician assigned to this work order.</p>
                  <Button
                    size="xs"
                    onClick={() => setIsAssignOpen(true)}
                    className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold uppercase tracking-wider text-xs py-2 px-4 rounded-md shadow-sm border-none"
                  >
                    <User className="w-3.5 h-3.5 mr-1 text-white" />
                    Assign Field Technician
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Dedicated Admin Override Dialog (Explicit Actions & Audit Protection) */}
      <Dialog
        isOpen={isAdminOverrideOpen}
        onClose={() => setIsAdminOverrideOpen(false)}
        title="Administrative Workflow Override"
      >
        <form onSubmit={handleAdminOverrideSubmit} className="space-y-4 pt-2">
          {/* Warning Callout */}
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 space-y-2">
            <div className="flex items-center space-x-2 font-bold">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="uppercase tracking-wider font-mono">Administrative Exception Area</span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              You are about to override the normal technician workflow for this service request. This should only be used when the technician cannot complete the required action because of an operational, device, connectivity, or other exceptional problem.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-amber-200/80 text-[11px] font-mono">
              <div>
                <span className="text-amber-700 font-bold block">Service Request:</span>
                <span className="font-bold text-slate-900">{request.referenceCode}</span>
              </div>
              <div>
                <span className="text-amber-700 font-bold block">Technician:</span>
                <span className="font-bold text-slate-900">{request.assignedStaffName || 'Unassigned'}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Select Authorized Override Action <span className="text-rose-600">*</span>
            </label>
            <select
              value={overrideAction}
              onChange={(e) => {
                const action = Number(e.target.value) as AdminOverrideAction;
                setOverrideAction(action);
                if (action === AdminOverrideAction.RecordDiagnosis) {
                  setOverrideDiagnosisFindings(request.diagnosticFindings || '');
                  setOverrideEstimatedLaborHours(String(request.estimatedLaborHours || '2.5'));
                  setOverrideRecommendedScope(request.recommendedScope || '');
                }
              }}
              className="w-full h-10 px-3 border border-slate-300 rounded-md text-xs font-bold focus:ring-2 focus:ring-slate-900 bg-white"
            >
              <option value={AdminOverrideAction.ForceWorkInProgress}>
                Force Status to Work In Progress
              </option>
              <option value={AdminOverrideAction.RecordDiagnosis}>
                Record Diagnostic Findings (On Behalf of Offline Technician)
              </option>
              <option value={AdminOverrideAction.OverrideCompletion}>
                Mark Service as Completed (Override Field Verification)
              </option>
              <option value={AdminOverrideAction.HoldServiceRequest}>
                Place Service Request On Hold
              </option>
              <option value={AdminOverrideAction.RevertToAssigned}>
                Revert Status to Technician Assigned (Pending Diagnostics)
              </option>
              <option value={AdminOverrideAction.UnassignAndReset}>
                Unassign Technician & Reset to Awaiting Assignment
              </option>
              <option value={AdminOverrideAction.CancelServiceRequest}>
                Cancel Service Request
              </option>
            </select>
          </div>

          {/* Conditional Diagnosis Fields for RecordDiagnosis Override */}
          {overrideAction === AdminOverrideAction.RecordDiagnosis && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  On-Site Diagnostic Findings <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Root cause findings observed on site..."
                  value={overrideDiagnosisFindings}
                  onChange={(e) => setOverrideDiagnosisFindings(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Estimated Labor (Hours)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={overrideEstimatedLaborHours}
                    onChange={(e) => setOverrideEstimatedLaborHours(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Recommended Scope & Parts
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Replace heating coil"
                    value={overrideRecommendedScope}
                    onChange={(e) => setOverrideRecommendedScope(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Mandatory Justification / Reason <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Technician finished repair on site but mobile device was offline; confirmed operational test with client facility manager..."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-md text-xs font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
            <p className="text-[10px] text-slate-500 mt-1 font-sans">
              This reason will be permanently recorded in the immutable audit log and notified to the technician.
            </p>
          </div>

          {/* Mandatory Confirmation Checkbox */}
          <div className="p-3 bg-amber-500/10 border border-amber-300 rounded-md space-y-2">
            <div className="flex items-start space-x-2">
              <input
                type="checkbox"
                id="overrideConfirmationCheckbox"
                checked={overrideConfirmed}
                onChange={(e) => setOverrideConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
              <label htmlFor="overrideConfirmationCheckbox" className="text-xs font-bold text-amber-950 leading-snug cursor-pointer select-none">
                I understand that I am overriding the technician workflow for this service request.
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsAdminOverrideOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!overrideReason.trim() || !overrideConfirmed}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs uppercase cursor-pointer"
              isLoading={adminOverrideMutation.isPending}
            >
              Confirm Override
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Assign Staff Dialog */}
      <Dialog isOpen={isAssignOpen} onClose={() => setIsAssignOpen(false)} title="Assign Technician to Service Request">
        <form onSubmit={handleAssignSubmit} className="space-y-4 pt-2">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-500 block">Service Request Reference:</span>
            <span className="font-mono font-bold text-slate-900">{request.referenceCode}</span>
            <span className="text-slate-400 block">— {request.customerName}</span>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            <label className="block text-xs font-bold text-slate-700 uppercase">Select Field Technician</label>
            {(staffList || []).map((st) => {
              const isSelected = selectedStaffId === st.id;
              const isAccountActive = st.isActive ?? true;
              const assignedCount = st.activeJobsCount ?? 0;
              const activeCount = st.activeJobsCount ?? 0;
              const waitingCount = st.waitingJobsCount ?? 0;

              return (
                <div
                  key={st.id}
                  onClick={() => isAccountActive && setSelectedStaffId(st.id)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    !isAccountActive
                      ? 'border-slate-200 bg-slate-50/60 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10 cursor-pointer'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-xs">{st.staffName}</span>
                        {!isAccountActive && (
                          <span className="px-1.5 py-0.2 text-[9px] font-bold bg-slate-200 text-slate-600 rounded">
                            Deactivated
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{st.expertise || 'Field Technician'}</p>
                      {st.phoneNumber && (
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">{st.phoneNumber}</p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {isAccountActive ? (
                        <>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {assignedCount} {assignedCount === 1 ? 'Job' : 'Jobs'}
                          </span>
                          <button
                            type="button"
                            className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                              isSelected
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            {isSelected ? 'Selected ✓' : 'Select'}
                          </button>
                        </>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                          INACTIVE
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Workload Breakdown */}
                  {isAccountActive && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center space-x-3 text-[11px]">
                        <span className="text-slate-500">
                          Assigned: <strong className="text-slate-900">{assignedCount}</strong>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500">
                          Active: <strong className="text-sky-700">{activeCount}</strong>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500">
                          Waiting: <strong className="text-amber-700">{waitingCount}</strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!selectedStaffId}
              className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold"
              isLoading={assignMutation.isPending}
            >
              Assign Selected Technician
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Record Diagnostic Findings Dialog */}
      <Dialog isOpen={isDiagnosisOpen} onClose={() => setIsDiagnosisOpen(false)} title="Record Technical Diagnostic Findings">
        <form onSubmit={handleDiagnosisSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Diagnostic Findings & Root Cause <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Main drive motor bearing seized causing high current draw and circuit breaker trip..."
              value={diagnosticFindings}
              onChange={(e) => setDiagnosticFindings(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xs text-xs font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Recommended Scope of Work & Parts Needed <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Replace main drive motor assembly (PRT-ELX-003), recalibrate inverter board, test under full load..."
              value={recommendedScope}
              onChange={(e) => setRecommendedScope(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xs text-xs font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Estimated Technician Labor Hours <span className="text-rose-600">*</span>
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="100"
              required
              value={estimatedLaborHours}
              onChange={(e) => setEstimatedLaborHours(e.target.value)}
              className="w-full h-10 px-3 border border-slate-300 rounded-xs text-xs font-mono font-bold focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsDiagnosisOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs uppercase cursor-pointer"
              isLoading={diagnosisMutation.isPending}
            >
              Save Diagnostic Findings ➔
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Authoritative Final Invoice & Completion Modal */}
      <CompleteAndInvoiceModal
        isOpen={isCompleteAndInvoiceOpen}
        onClose={() => setIsCompleteAndInvoiceOpen(false)}
        serviceRequest={request}
        initialQuotation={activeQuotation}
        linkedQuotations={linkedQuotations}
        onSuccess={(result) => {
          setIsCompleteAndInvoiceOpen(false);
          setResultData(result);
        }}
      />

      {/* SUCCESS / COMPLETION POPUP MODAL (Admin Workflow Parity) */}
      {resultData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs font-sans animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-center">
            <div className="h-14 w-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">
                Service Job Completed Successfully
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Final tax invoice generated and work order archived.
              </p>
            </div>

            {/* Details Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-left space-y-1.5">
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
                <span className="text-slate-500 font-medium">Settlement:</span>
                <span className="font-mono font-bold text-slate-800">
                  {(resultData.invoice.amountPaidAed || 0).toFixed(2)} AED Paid (Balance: {(resultData.invoice.balanceDueAed || 0).toFixed(2)} AED)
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
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Official Invoice PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleWhatsAppCustomer(resultData)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Customer Receipt</span>
              </button>

              <button
                type="button"
                onClick={() => setResultData(null)}
                className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
              >
                Close & View Service Request
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Modal 6: Edit Service Location & Map URL Modal */}
      {request && (
        <EditServiceLocationModal
          isOpen={isEditLocationOpen}
          onClose={() => setIsEditLocationOpen(false)}
          serviceRequestId={requestId}
          initialLocationName={request.locationName}
          initialLocationArea={request.locationArea}
          initialServiceAddress={request.serviceAddress}
          initialLandmarkNotes={request.landmarkNotes}
          initialMapUrl={request.mapUrl}
        />
      )}

      {/* Modal 7: Edit Service Request Details Modal */}
      {request && (
        <EditServiceRequestModal
          isOpen={isEditDetailsOpen}
          onClose={() => setIsEditDetailsOpen(false)}
          request={request}
        />
      )}

      {/* Modal 8: Delete Service Request Modal */}
      {request && (
        <DeleteServiceRequestModal
          isOpen={isDeleteOpen}
          onClose={() => setIsDeleteOpen(false)}
          request={request}
        />
      )}
    </div>
  );
}
