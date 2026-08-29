/**
 * MAGNAVOLT Quotation Status — Centralized Domain Status Contract
 *
 * Single authoritative source of truth for normalizing, evaluating,
 * and presenting Quotation statuses across Admin and Technician portals.
 *
 * Backend Core Enum Mapping:
 * - 1: Draft (Quotation in preparation / uncommitted)
 * - 2: Sent (Sent to customer / awaiting customer approval)
 * - 3: Approved (Customer accepted / work authorized)
 * - 4: Rejected (Customer declined / requires revision)
 * - 5: Revised (Superseded by newer quotation revision)
 * - 6: Invoiced (Converted into final tax invoice)
 */

export enum QuotationStatusCode {
  Draft = 1,
  Sent = 2,
  Approved = 3,
  Rejected = 4,
  Revised = 5,
  Invoiced = 6,
}

export type CanonicalQuotationStatus =
  | 'Draft'
  | 'Sent'
  | 'Approved'
  | 'Rejected'
  | 'Revised'
  | 'Invoiced';

/**
 * Normalizes any backend status representation (number, numeric string, legacy text)
 * into a single canonical status name.
 */
export function normalizeQuotationStatus(status: unknown): CanonicalQuotationStatus {
  if (status === null || status === undefined) {
    return 'Draft';
  }

  // Handle number or numeric string
  const num = typeof status === 'number' ? status : Number(status);
  if (!isNaN(num) && num > 0) {
    switch (num) {
      case QuotationStatusCode.Draft:
        return 'Draft';
      case QuotationStatusCode.Sent:
        return 'Sent';
      case QuotationStatusCode.Approved:
        return 'Approved';
      case QuotationStatusCode.Rejected:
        return 'Rejected';
      case QuotationStatusCode.Revised:
        return 'Revised';
      case QuotationStatusCode.Invoiced:
        return 'Invoiced';
      default:
        break;
    }
  }

  // Handle string status names & legacy variants
  const s = String(status).toLowerCase().replace(/[\s_-]/g, '');
  switch (s) {
    case 'draft':
    case 'new':
    case 'created':
      return 'Draft';

    case 'sent':
    case 'senttocustomer':
    case 'pending':
    case 'pendingapproval':
    case 'awaitingapproval':
    case 'submitted':
      return 'Sent';

    case 'approved':
    case 'accepted':
    case 'confirmed':
    case 'authorized':
      return 'Approved';

    case 'rejected':
    case 'declined':
    case 'cancelled':
    case 'canceled':
    case 'void':
      return 'Rejected';

    case 'revised':
    case 'superseded':
    case 'supersededrevision':
    case 'historical':
      return 'Revised';

    case 'invoiced':
    case 'convertedtoinvoice':
    case 'billed':
    case 'closed':
      return 'Invoiced';

    default:
      return 'Draft';
  }
}

/**
 * Human-readable full descriptive label for quotation status.
 */
export function getQuotationStatusLabel(status: unknown): string {
  const canonical = normalizeQuotationStatus(status);
  switch (canonical) {
    case 'Draft':
      return 'Draft';
    case 'Sent':
      return 'Issued';
    case 'Approved':
      return 'Approved';
    case 'Rejected':
      return 'Rejected';
    case 'Revised':
      return 'Superseded';
    case 'Invoiced':
      return 'Invoiced';
  }
}

/**
 * Human-readable concise short label for badges and compact UI buttons.
 */
export function getQuotationStatusShortLabel(status: unknown): string {
  const canonical = normalizeQuotationStatus(status);
  switch (canonical) {
    case 'Draft':
      return 'Draft';
    case 'Sent':
      return 'Issued';
    case 'Approved':
      return 'Approved';
    case 'Rejected':
      return 'Rejected';
    case 'Revised':
      return 'Superseded';
    case 'Invoiced':
      return 'Invoiced';
  }
}

export interface QuotationStatusBadgeConfig {
  label: string;
  badgeClass: string;
  dotClass: string;
  variant: 'neutral' | 'info' | 'warning' | 'success' | 'destructive';
}

/**
 * UI Badge configuration for quotation statuses.
 */
export function getQuotationStatusBadgeConfig(status: unknown): QuotationStatusBadgeConfig {
  const canonical = normalizeQuotationStatus(status);
  switch (canonical) {
    case 'Draft':
      return {
        label: 'Draft',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
        dotClass: 'bg-slate-400',
        variant: 'neutral',
      };
    case 'Sent':
      return {
        label: 'Issued',
        badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
        dotClass: 'bg-blue-600',
        variant: 'info',
      };
    case 'Approved':
      return {
        label: 'Approved',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dotClass: 'bg-emerald-600',
        variant: 'success',
      };
    case 'Rejected':
      return {
        label: 'Rejected',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        dotClass: 'bg-rose-600',
        variant: 'destructive',
      };
    case 'Revised':
      return {
        label: 'Superseded',
        badgeClass: 'bg-slate-100 text-slate-500 border-slate-300',
        dotClass: 'bg-slate-400',
        variant: 'neutral',
      };
    case 'Invoiced':
      return {
        label: 'Invoiced',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dotClass: 'bg-emerald-600',
        variant: 'success',
      };
  }
}

export interface QuotationBannerInfo {
  title: string;
  message: string;
  bannerClass: string;
  iconColor: string;
}

/**
 * Generates status-aware information banner copy for service tickets.
 */
export function getQuotationBannerInfo(
  quotationNumber: string,
  status: unknown
): QuotationBannerInfo {
  const canonical = normalizeQuotationStatus(status);
  const cleanNumber = quotationNumber.startsWith('#') ? quotationNumber.slice(1) : quotationNumber;

  switch (canonical) {
    case 'Draft':
      return {
        title: 'Quotation In Preparation',
        message: `Quotation ${cleanNumber} is still being prepared.`,
        bannerClass: 'bg-amber-50/80 border-amber-200/90 text-amber-950',
        iconColor: 'text-brand-orange',
      };
    case 'Sent':
      return {
        title: 'Quotation Issued',
        message: `Quotation ${cleanNumber} has been issued and is ready for field repair execution and final tax invoicing.`,
        bannerClass: 'bg-blue-50 border-blue-200 text-blue-950',
        iconColor: 'text-blue-600',
      };
    case 'Approved':
      return {
        title: 'Quotation Approved',
        message: `Quotation ${cleanNumber} is ready for service completion and final invoicing.`,
        bannerClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
        iconColor: 'text-emerald-600',
      };
    case 'Rejected':
      return {
        title: 'Quotation Rejected',
        message: `Quotation ${cleanNumber} was rejected and requires review or revision.`,
        bannerClass: 'bg-rose-50 border-rose-200 text-rose-950',
        iconColor: 'text-rose-600',
      };
    case 'Revised':
      return {
        title: 'Quotation Superseded',
        message: `Quotation ${cleanNumber} has been superseded by a newer revision.`,
        bannerClass: 'bg-slate-50 border-slate-200 text-slate-700',
        iconColor: 'text-slate-500',
      };
    case 'Invoiced':
      return {
        title: 'Quotation Invoiced',
        message: `Quotation ${cleanNumber} has been converted into a final invoice.`,
        bannerClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
        iconColor: 'text-emerald-600',
      };
  }
}

/**
 * Predicate helpers for evaluating quotation lifecycle states safely.
 */
export function isQuotationDraft(status: unknown): boolean {
  return normalizeQuotationStatus(status) === 'Draft';
}

export function isQuotationSent(status: unknown): boolean {
  return normalizeQuotationStatus(status) === 'Sent';
}

export function isQuotationApproved(status: unknown): boolean {
  const canonical = normalizeQuotationStatus(status);
  return canonical === 'Approved' || canonical === 'Invoiced';
}

export function isQuotationRejected(status: unknown): boolean {
  return normalizeQuotationStatus(status) === 'Rejected';
}

export function isQuotationRevised(status: unknown): boolean {
  return normalizeQuotationStatus(status) === 'Revised';
}

export function isQuotationInvoiced(status: unknown): boolean {
  return normalizeQuotationStatus(status) === 'Invoiced';
}

/**
 * Predicate helper for evaluating whether a quotation is active and eligible for invoicing.
 * Draft, Sent, Approved, and Invoiced are active valid states.
 * Rejected and Revised (superseded) are inactive states.
 */
export function isQuotationActive(status: unknown): boolean {
  const canonical = normalizeQuotationStatus(status);
  return canonical === 'Draft' || canonical === 'Sent' || canonical === 'Approved' || canonical === 'Invoiced';
}

export function isQuotationInvoicable(status: unknown): boolean {
  return isQuotationActive(status);
}
