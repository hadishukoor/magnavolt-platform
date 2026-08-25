import { ServiceRequestDto } from '../types/serviceRequest.types';
import { QuotationDto } from '../types/quotation.types';
import { InvoiceDto } from '../types/invoice.types';
import { formatPersistedTimestamp } from './dateUtils';
import {
  isServiceRequestCompleted,
  isServiceRequestCancelled,
  isServiceRequestOnHold,
  isServiceRequestInProgress,
} from './serviceRequestStatusUtils';

export interface WorkflowTimelineStep {
  id: number;
  title: string;
  subtitle: string;
  status: 'completed' | 'current' | 'upcoming' | 'skipped';
  timestamp?: string | null;
}

export interface ServiceRequestOperationalInfo {
  stageKey: string;
  stageName: string;
  badgeText: string;
  badgeClass: string;
  badgeDotClass: string;
  badgeBorderClass: string;
  nextActionDescription: string;
  primaryAction?: {
    label: string;
    actionType: 'assign' | 'record-diagnosis' | 'create-quotation' | 'view-quotation' | 'view-invoice' | 'view-history' | 'finish-work';
    path?: string;
  };
  timelineSteps: WorkflowTimelineStep[];
}

export function getServiceRequestOperationalInfo(
  sr: ServiceRequestDto,
  quotations?: QuotationDto[],
  invoices?: InvoiceDto[]
): ServiceRequestOperationalInfo {
  const isQuickFix = String(sr.serviceType || '').toLowerCase() === 'quickfix' || String(sr.serviceType) === '2';
  
  const linkedQuotes = (quotations || []).filter((q) => q.serviceRequestId === sr.id);
  const latestQuote = linkedQuotes.length > 0 
    ? linkedQuotes[linkedQuotes.length - 1] 
    : (sr.hasQuotation || Boolean(sr.primaryQuotationId))
    ? ({
        id: sr.primaryQuotationId || 0,
        quotationNumber: sr.primaryQuotationNumber || `QT-${sr.primaryQuotationId}`,
        serviceRequestId: sr.id,
        status: sr.quotationStatus || 'Created',
        createdAt: sr.createdAt,
        totalAmountAed: sr.quotationTotalAed,
      } as any)
    : undefined;

  const isQuoteApproved = latestQuote && (String(latestQuote.status).toLowerCase() === 'approved' || String(latestQuote.status) === '3');
  
  const linkedInvs = (invoices || []).filter(
    (inv) => inv.serviceRequestId === sr.id || (latestQuote && inv.quotationNumber === latestQuote.quotationNumber)
  );
  const latestInvoice = linkedInvs.length > 0 
    ? linkedInvs[linkedInvs.length - 1] 
    : (sr.hasInvoice || Boolean(sr.primaryInvoiceId))
    ? ({
        id: sr.primaryInvoiceId || 0,
        invoiceNumber: sr.primaryInvoiceNumber || `INV-${sr.primaryInvoiceId}`,
        serviceRequestId: sr.id,
        status: sr.invoiceStatus || 'Issued',
        createdAt: sr.closedAt || sr.updatedAt,
        totalAmountAed: sr.invoiceTotalAed,
      } as any)
    : undefined;

  const isCompleted = isServiceRequestCompleted(sr.status);
  const isCancelled = isServiceRequestCancelled(sr.status);
  const isOnHold = isServiceRequestOnHold(sr.status);
  const isAssigned = !!sr.assignedStaffMemberId;
  const hasDiagnosis = !!(sr.diagnosticFindings && sr.diagnosticFindings.trim().length > 0);
  const isWorkStarted = isServiceRequestInProgress(sr.status) || hasDiagnosis;

  let stageKey = 'AwaitingTechnician';
  let stageName = 'Awaiting Technician Assignment';
  let badgeText = 'AWAITING TECHNICIAN';
  let badgeClass = 'bg-amber-50 text-amber-800 border-amber-300';
  let badgeDotClass = 'bg-amber-500';
  let badgeBorderClass = 'border-amber-300';
  let nextActionDescription = 'Assign a certified field technician to perform on-site inspection.';
  let primaryAction: ServiceRequestOperationalInfo['primaryAction'] = {
    label: 'Assign Technician',
    actionType: 'assign',
  };

  if (isCancelled) {
    stageKey = 'Cancelled';
    stageName = 'Service Request Cancelled';
    badgeText = 'CANCELLED';
    badgeClass = 'bg-rose-50 text-rose-800 border-rose-300';
    badgeDotClass = 'bg-rose-500';
    badgeBorderClass = 'border-rose-300';
    nextActionDescription = 'This service request was cancelled. No further field action required.';
    primaryAction = {
      label: 'View Audit History',
      actionType: 'view-history',
    };
  } else if (isCompleted) {
    stageKey = 'Completed';
    stageName = 'Service Completed & Closed';
    badgeText = 'SERVICE COMPLETED';
    badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    badgeDotClass = 'bg-emerald-500';
    badgeBorderClass = 'border-emerald-300';
    nextActionDescription = 'All technical work has been completed and verified on site.';
    primaryAction = latestInvoice
      ? { label: `View Invoice #${latestInvoice.invoiceNumber}`, actionType: 'view-invoice', path: `/admin/invoices/${latestInvoice.id}` }
      : { label: 'View Service History', actionType: 'view-history' };
  } else if (isOnHold) {
    stageKey = 'OnHold';
    stageName = 'Service Placed On Hold';
    badgeText = 'ON HOLD';
    badgeClass = 'bg-slate-100 text-slate-800 border-slate-300';
    badgeDotClass = 'bg-slate-500';
    badgeBorderClass = 'border-slate-300';
    nextActionDescription = 'Job temporarily paused awaiting client site access, permits, or parts.';
    primaryAction = {
      label: 'View History',
      actionType: 'view-history',
    };
  } else if (isQuickFix) {
    stageKey = 'QuickFixDirect';
    stageName = 'Quick Fix Direct Service';
    badgeText = 'QUICK FIX DIRECT';
    badgeClass = 'bg-amber-500/15 text-amber-900 border-amber-400';
    badgeDotClass = 'bg-amber-500';
    badgeBorderClass = 'border-amber-400';
    nextActionDescription = 'Direct field service executed with immediate invoicing and settlement.';
    primaryAction = latestInvoice
      ? { label: `View Invoice #${latestInvoice.invoiceNumber}`, actionType: 'view-invoice', path: `/admin/invoices/${latestInvoice.id}` }
      : { label: 'Complete Service', actionType: 'finish-work' };
  } else if (isQuoteApproved) {
    stageKey = 'QuotationApproved';
    stageName = 'Quotation Approved — In Repair';
    badgeText = 'QUOTATION APPROVED';
    badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    badgeDotClass = 'bg-emerald-500';
    badgeBorderClass = 'border-emerald-300';
    nextActionDescription = 'Customer approved quotation. Technician is authorized to execute repair.';
    primaryAction = latestQuote
      ? { label: `View Quotation #${latestQuote.quotationNumber}`, actionType: 'view-quotation', path: `/admin/quotations?serviceRequestId=${sr.id}` }
      : { label: 'Complete Service', actionType: 'finish-work' };
  } else if (latestQuote) {
    if (!isAssigned) {
      const isExplicitAdminOverride = Boolean(
        latestQuote.isAdminOverride ||
        latestQuote.createdByName?.toLowerCase() === 'admin' ||
        latestQuote.preparedByStaffRole?.toLowerCase() === 'administrator'
      );

      if (isExplicitAdminOverride) {
        stageKey = 'QuotationCreatedAdminOverride';
        stageName = 'Quotation Created (Admin Override)';
        badgeText = 'ADMIN OVERRIDE QUOTE';
        badgeClass = 'bg-purple-50 text-purple-900 border-purple-300';
        badgeDotClass = 'bg-purple-600';
        badgeBorderClass = 'border-purple-300';
        nextActionDescription = `Quotation #${latestQuote.quotationNumber} issued via Admin Override for unassigned ticket. Awaiting customer commercial approval.`;
      } else {
        stageKey = 'InvalidUnassignedQuote';
        stageName = 'Invalid State — Unassigned Quotation';
        badgeText = 'UNASSIGNED QUOTE';
        badgeClass = 'bg-rose-50 text-rose-800 border-rose-300';
        badgeDotClass = 'bg-rose-500';
        badgeBorderClass = 'border-rose-300';
        nextActionDescription = `Quotation #${latestQuote.quotationNumber} exists without assigned technician. Assign a certified technician or review audit logs.`;
      }
    } else {
      stageKey = 'QuotationCreated';
      stageName = 'Quotation Created — Pending Customer Approval';
      badgeText = 'QUOTATION CREATED';
      badgeClass = 'bg-purple-50 text-purple-800 border-purple-300';
      badgeDotClass = 'bg-purple-500';
      badgeBorderClass = 'border-purple-300';
      nextActionDescription = `Quotation #${latestQuote.quotationNumber} issued. Awaiting customer commercial approval.`;
    }
    primaryAction = {
      label: `Review Quotation #${latestQuote.quotationNumber}`,
      actionType: 'view-quotation',
      path: `/admin/quotations?serviceRequestId=${sr.id}`,
    };
  } else if (hasDiagnosis && isAssigned) {
    stageKey = 'DiagnosisCompleted';
    stageName = 'Diagnosis Completed — Ready for Quotation';
    badgeText = 'DIAGNOSIS COMPLETED';
    badgeClass = 'bg-purple-50 text-purple-800 border-purple-300';
    badgeDotClass = 'bg-purple-500';
    badgeBorderClass = 'border-purple-300';
    nextActionDescription = 'Technician recorded on-site diagnostic findings. Generate formal quotation for client.';
    primaryAction = {
      label: 'Create Service Quotation',
      actionType: 'create-quotation',
    };
  } else if (isWorkStarted && isAssigned) {
    stageKey = 'WorkInProgress';
    stageName = 'Work In Progress';
    badgeText = 'WORK IN PROGRESS';
    badgeClass = 'bg-amber-50 text-amber-800 border-amber-300';
    badgeDotClass = 'bg-amber-500';
    badgeBorderClass = 'border-amber-300';
    nextActionDescription = 'Technician is currently performing inspection and diagnosis on site.';
    primaryAction = {
      label: 'Record Diagnostic Findings',
      actionType: 'record-diagnosis',
    };
  } else if (isAssigned) {
    stageKey = 'TechnicianAssigned';
    stageName = 'Technician Assigned';
    badgeText = 'TECHNICIAN ASSIGNED';
    badgeClass = 'bg-blue-50 text-blue-800 border-blue-300';
    badgeDotClass = 'bg-blue-500';
    badgeBorderClass = 'border-blue-300';
    nextActionDescription = `Assigned to ${sr.assignedStaffName || 'Technician'}. Technician will inspect equipment on site.`;
    primaryAction = {
      label: 'Record Diagnostics',
      actionType: 'record-diagnosis',
    };
  }

  // Generate 7-step timeline
  const timelineSteps: WorkflowTimelineStep[] = [
    {
      id: 1,
      title: 'Service Requested',
      subtitle: sr.customerName ? `Logged for ${sr.customerName}` : 'Ticket intake logged',
      status: 'completed',
      timestamp: sr.createdAt,
    },
    {
      id: 2,
      title: 'Technician Assigned',
      subtitle: isAssigned ? (sr.assignedStaffName || 'Technician Assigned') : 'Awaiting assignment',
      status: isAssigned ? 'completed' : isCancelled ? 'skipped' : 'current',
      timestamp: isAssigned ? (sr.updatedAt || sr.createdAt) : null,
    },
    {
      id: 3,
      title: 'Diagnostics Recorded',
      subtitle: hasDiagnosis ? 'Diagnostic findings submitted' : 'On-site technical inspection',
      status: hasDiagnosis
        ? 'completed'
        : isAssigned && !isCancelled && !isCompleted
        ? 'current'
        : isCancelled
        ? 'skipped'
        : 'upcoming',
      timestamp: sr.diagnosedAt || null,
    },
    {
      id: 4,
      title: isQuickFix ? 'Quotation (Skipped)' : 'Quotation Issued',
      subtitle: isQuickFix
        ? 'Direct emergency repair'
        : latestQuote
        ? `Quotation #${latestQuote.quotationNumber}`
        : 'Awaiting quotation draft',
      status: isQuickFix
        ? 'skipped'
        : latestQuote
        ? 'completed'
        : hasDiagnosis && !isCancelled && !isCompleted
        ? 'current'
        : isCancelled
        ? 'skipped'
        : 'upcoming',
      timestamp: latestQuote ? latestQuote.createdAt : null,
    },
    {
      id: 5,
      title: isQuickFix ? 'Approval (Direct)' : 'Customer Approval',
      subtitle: isQuickFix
        ? 'Pre-authorized quick fix'
        : isQuoteApproved
        ? 'Commercial scope approved'
        : 'Pending client confirmation',
      status: isQuickFix
        ? 'skipped'
        : isQuoteApproved
        ? 'completed'
        : latestQuote && !isCancelled && !isCompleted
        ? 'current'
        : isCancelled
        ? 'skipped'
        : 'upcoming',
      timestamp: latestQuote && isQuoteApproved ? latestQuote.approvedAt : null,
    },
    {
      id: 6,
      title: 'Repair & Field Work',
      subtitle: isCompleted
        ? 'Field repairs finished'
        : isWorkStarted
        ? 'Work actively in progress'
        : 'Maintenance execution',
      status: isCompleted
        ? 'completed'
        : (isQuoteApproved || isQuickFix || isWorkStarted) && !isCancelled
        ? 'current'
        : isCancelled
        ? 'skipped'
        : 'upcoming',
      timestamp: isCompleted ? (sr.closedAt || sr.updatedAt) : null,
    },
    {
      id: 7,
      title: 'Service Completed',
      subtitle: isCompleted ? 'Final verification & closure' : isCancelled ? 'Request cancelled' : 'Ticket resolution',
      status: isCompleted ? 'completed' : isCancelled ? 'skipped' : 'upcoming',
      timestamp: sr.closedAt || null,
    },
  ];

  return {
    stageKey,
    stageName,
    badgeText,
    badgeClass,
    badgeDotClass,
    badgeBorderClass,
    nextActionDescription,
    primaryAction,
    timelineSteps,
  };
}

export function formatTimelineTimestamp(dateStr?: string | null): string {
  if (!dateStr) return 'Pending';
  return formatPersistedTimestamp(dateStr, true);
}
