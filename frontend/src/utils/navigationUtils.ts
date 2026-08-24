/**
 * MAGNAVOLT Document & Job Navigation Context Utilities
 *
 * Provides authoritative resolution for context-aware back navigation between:
 * - Technician Job Details (/tech/jobs/:id) <-> Quotations (/tech/quotations/:id)
 * - Technician Job Details (/tech/jobs/:id) <-> Invoices (/tech/invoices/:id)
 * - Admin Service Requests (/admin/servicerequests/:id) <-> Quotations (/admin/quotations/:id)
 * - Admin Service Requests (/admin/servicerequests/:id) <-> Invoices (/admin/invoices/:id)
 */

export interface NavigationOriginState {
  from?: string;
  serviceRequestId?: number | string;
  serviceRequestReference?: string;
  originLabel?: string;
}

export interface ResolveDocumentBackNavOptions {
  role: 'tech' | 'admin';
  documentType: 'quotation' | 'invoice';
  serviceRequestId?: number | string | null;
  serviceRequestReference?: string | null;
  locationState?: unknown;
  searchParams?: URLSearchParams;
}

export interface BackNavResolution {
  path: string;
  label: string;
  isReturnToJob: boolean;
}

export function resolveDocumentBackNavigation({
  role,
  documentType,
  serviceRequestId,
  serviceRequestReference,
  locationState,
  searchParams,
}: ResolveDocumentBackNavOptions): BackNavResolution {
  const state = (locationState as NavigationOriginState) || {};
  const returnTo = searchParams?.get('returnTo');
  const paramSrId = searchParams?.get('serviceRequestId');

  const resolvedSrId = state.serviceRequestId || paramSrId || serviceRequestId;
  const resolvedSrRef = state.serviceRequestReference || serviceRequestReference || (resolvedSrId ? `SR-${resolvedSrId}` : '');

  const defaultListPath = role === 'admin'
    ? (documentType === 'quotation' ? '/admin/quotations' : '/admin/invoices')
    : (documentType === 'quotation' ? '/tech/quotations' : '/tech/invoices');

  const defaultListLabel = role === 'admin'
    ? (documentType === 'quotation' ? 'Back to Quotations Ledger' : 'Back to Invoices Ledger')
    : (documentType === 'quotation' ? 'Back to Quotations' : 'Back to Invoices');

  const jobDetailBasePath = role === 'admin' ? '/admin/servicerequests' : '/tech/jobs';
  const jobDetailLabel = role === 'admin' ? 'Back to Service Request' : 'Back to Job';

  // 1. Check explicit state.from (if valid internal path)
  if (state.from && typeof state.from === 'string' && state.from.startsWith('/')) {
    const isJob = state.from.includes('/jobs') || state.from.includes('/servicerequests');
    return {
      path: state.from,
      label: isJob ? (resolvedSrRef ? `${jobDetailLabel} (${resolvedSrRef})` : jobDetailLabel) : (state.originLabel || defaultListLabel),
      isReturnToJob: isJob,
    };
  }

  // 2. Check query param returnTo === 'job' / 'serviceRequest'
  if (returnTo === 'job' || returnTo === 'serviceRequest' || returnTo === 'sr') {
    if (resolvedSrId) {
      return {
        path: `${jobDetailBasePath}/${resolvedSrId}`,
        label: resolvedSrRef ? `${jobDetailLabel} (${resolvedSrRef})` : jobDetailLabel,
        isReturnToJob: true,
      };
    }
  }

  // 3. If document is linked to a Service Request, provide contextual return to that job
  if (resolvedSrId && Number(resolvedSrId) > 0) {
    return {
      path: `${jobDetailBasePath}/${resolvedSrId}`,
      label: resolvedSrRef ? `${jobDetailLabel} (${resolvedSrRef})` : jobDetailLabel,
      isReturnToJob: true,
    };
  }

  // 4. Safe Default Fallback (List page)
  return {
    path: defaultListPath,
    label: defaultListLabel,
    isReturnToJob: false,
  };
}

/**
 * Creates navigation state & query params for linking from a Job Detail to a Quotation or Invoice.
 */
export function buildDocumentLink({
  role,
  documentType,
  documentId,
  serviceRequestId,
  serviceRequestReference,
}: {
  role: 'tech' | 'admin';
  documentType: 'quotation' | 'invoice';
  documentId: number | string;
  serviceRequestId?: number | string | null;
  serviceRequestReference?: string | null;
}): {
  pathname: string;
  search: string;
  state: NavigationOriginState;
} {
  const basePath = role === 'admin'
    ? (documentType === 'quotation' ? `/admin/quotations/${documentId}` : `/admin/invoices/${documentId}`)
    : (documentType === 'quotation' ? `/tech/quotations/${documentId}` : `/tech/invoices/${documentId}`);

  const originPath = role === 'admin'
    ? (serviceRequestId ? `/admin/servicerequests/${serviceRequestId}` : '/admin/servicerequests')
    : (serviceRequestId ? `/tech/jobs/${serviceRequestId}` : '/tech/jobs');

  const search = serviceRequestId ? `?returnTo=${role === 'admin' ? 'serviceRequest' : 'job'}&serviceRequestId=${serviceRequestId}` : '';

  return {
    pathname: basePath,
    search,
    state: {
      from: originPath,
      serviceRequestId: serviceRequestId ?? undefined,
      serviceRequestReference: serviceRequestReference ?? undefined,
      originLabel: role === 'admin' ? 'Back to Service Request' : 'Back to Job Details',
    },
  };
}
