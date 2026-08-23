/**
 * MAGNAVOLT Service Request Status — Centralized Domain Status Contract
 *
 * Single authoritative source of truth for normalizing, evaluating,
 * and presenting Service Request statuses across both Admin and Technician portals.
 *
 * Backend Core Enum Mapping:
 * - 1: PendingReview (Intake logged, awaiting dispatch)
 * - 2: InspectionRequired (Technician assigned, awaiting start-work)
 * - 3: Quoted (Commercial proposal / pre-bill generated)
 * - 4: InProgress (Technician started work / actively diagnosing / repairing)
 * - 5: OnHold (Temporarily paused awaiting parts or customer permission)
 * - 6: Completed (Finalized with Tax Invoice & Closed)
 * - 7: Cancelled (Voided / cancelled ticket)
 */

export enum ServiceRequestStatusCode {
  PendingReview = 1,
  InspectionRequired = 2,
  Quoted = 3,
  InProgress = 4,
  OnHold = 5,
  Completed = 6,
  Cancelled = 7,
}

export type CanonicalServiceRequestStatus =
  | 'PendingReview'
  | 'InspectionRequired'
  | 'Quoted'
  | 'InProgress'
  | 'OnHold'
  | 'Completed'
  | 'Cancelled';

/**
 * Normalizes any backend status representation (number, string, legacy variant)
 * into a single canonical status name.
 */
export function normalizeServiceRequestStatus(status: unknown): CanonicalServiceRequestStatus {
  if (status === null || status === undefined) {
    return 'PendingReview';
  }

  // Handle number or numeric string
  const num = typeof status === 'number' ? status : Number(status);
  if (!isNaN(num) && num > 0) {
    switch (num) {
      case ServiceRequestStatusCode.PendingReview:
        return 'PendingReview';
      case ServiceRequestStatusCode.InspectionRequired:
        return 'InspectionRequired';
      case ServiceRequestStatusCode.Quoted:
        return 'Quoted';
      case ServiceRequestStatusCode.InProgress:
        return 'InProgress';
      case ServiceRequestStatusCode.OnHold:
        return 'OnHold';
      case ServiceRequestStatusCode.Completed:
        return 'Completed';
      case ServiceRequestStatusCode.Cancelled:
        return 'Cancelled';
      default:
        break;
    }
  }

  // Handle string status names & legacy variants
  const s = String(status).toLowerCase().replace(/[\s_-]/g, '');
  switch (s) {
    case 'completed':
    case 'closed':
    case 'finalized':
      return 'Completed';

    case 'inprogress':
    case 'inrepair':
    case 'indiagnosis':
    case 'diagnosing':
    case 'repairing':
      return 'InProgress';

    case 'quoted':
    case 'quotationpending':
    case 'quotationapproved':
    case 'proposal':
      return 'Quoted';

    case 'inspectionrequired':
    case 'inspectionassigned':
    case 'assigned':
      return 'InspectionRequired';

    case 'onhold':
    case 'hold':
    case 'paused':
      return 'OnHold';

    case 'cancelled':
    case 'canceled':
    case 'void':
      return 'Cancelled';

    case 'pending':
    case 'pendingreview':
    case 'intake':
    default:
      return 'PendingReview';
  }
}

/**
 * Authoritative check: Is the Service Request legitimately completed and closed?
 * STRICT: Only returns true if normalized status is 'Completed'.
 * Never infers completion from secondary objects or invoices.
 */
export function isServiceRequestCompleted(status: unknown): boolean {
  return normalizeServiceRequestStatus(status) === 'Completed';
}

/**
 * Authoritative check: Is the technician actively working on this service request?
 * True when status is InProgress (4).
 */
export function isServiceRequestInProgress(status: unknown): boolean {
  return normalizeServiceRequestStatus(status) === 'InProgress';
}

/**
 * Authoritative check: Has a formal commercial quotation been issued for this job?
 * True when status is Quoted (3).
 */
export function isServiceRequestQuoted(status: unknown): boolean {
  return normalizeServiceRequestStatus(status) === 'Quoted';
}

/**
 * Authoritative check: Is the job assigned to a technician awaiting start of work?
 * True when status is InspectionRequired (2).
 */
export function isServiceRequestInspectionRequired(status: unknown): boolean {
  return normalizeServiceRequestStatus(status) === 'InspectionRequired';
}

/**
 * Authoritative check: Is the job brand new and awaiting technician assignment?
 * True when status is PendingReview (1).
 */
export function isServiceRequestPendingReview(status: unknown): boolean {
  return normalizeServiceRequestStatus(status) === 'PendingReview';
}

/**
 * Authoritative check: Is the job temporarily on hold?
 * True when status is OnHold (5).
 */
export function isServiceRequestOnHold(status: unknown): boolean {
  return normalizeServiceRequestStatus(status) === 'OnHold';
}

/**
 * Authoritative check: Is the job cancelled?
 * True when status is Cancelled (7).
 */
export function isServiceRequestCancelled(status: unknown): boolean {
  return normalizeServiceRequestStatus(status) === 'Cancelled';
}

/**
 * Authoritative check: Is the job active (i.e. neither completed nor cancelled)?
 */
export function isServiceRequestActive(status: unknown): boolean {
  const normalized = normalizeServiceRequestStatus(status);
  return normalized !== 'Completed' && normalized !== 'Cancelled';
}

export interface StatusBadgeConfig {
  label: string;
  badgeClass: string;
  dotClass: string;
  borderClass: string;
}

/**
 * Returns consistent UI badge configuration for any Service Request status.
 */
export function getServiceRequestStatusBadgeConfig(
  status: unknown,
  hasDiagnosis: boolean = false
): StatusBadgeConfig {
  const normalized = normalizeServiceRequestStatus(status);

  switch (normalized) {
    case 'Completed':
      return {
        label: 'WORK COMPLETED',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
        dotClass: 'bg-emerald-500',
        borderClass: 'border-emerald-300',
      };

    case 'InProgress':
      return {
        label: hasDiagnosis ? 'DIAGNOSIS COMPLETED' : 'WORK IN PROGRESS',
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-300',
        dotClass: 'bg-sky-500',
        borderClass: 'border-sky-300',
      };

    case 'Quoted':
      return {
        label: 'QUOTATION ISSUED',
        badgeClass: 'bg-purple-50 text-purple-800 border-purple-300',
        dotClass: 'bg-purple-500',
        borderClass: 'border-purple-300',
      };

    case 'InspectionRequired':
      return {
        label: 'TECHNICIAN ASSIGNED',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
        dotClass: 'bg-amber-500',
        borderClass: 'border-amber-300',
      };

    case 'OnHold':
      return {
        label: 'ON HOLD',
        badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
        dotClass: 'bg-slate-500',
        borderClass: 'border-slate-300',
      };

    case 'Cancelled':
      return {
        label: 'CANCELLED',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-300',
        dotClass: 'bg-rose-500',
        borderClass: 'border-rose-300',
      };

    case 'PendingReview':
    default:
      return {
        label: 'PENDING REVIEW',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
        dotClass: 'bg-slate-400',
        borderClass: 'border-slate-200',
      };
  }
}
