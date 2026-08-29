/**
 * MAGNAVOLT Platform — Centralized Route Definitions & Role-Aware Navigation Helpers
 */

export const ROUTES = {
  PUBLIC: {
    HOME: '/',
    ABOUT: '/about',
    SERVICES: '/services',
    PARTS: '/parts',
    REFURBISHED: '/refurbished-machines',
    REQUEST_SERVICE: '/request-service',
    CONTACT: '/contact',
    BOOK: '/book',
  },
  AUTH: {
    LOGIN: '/login',
    ADMIN_LOGIN: '/admin/login',
    TECH_LOGIN: '/tech/login',
  },
  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin/dashboard',
    SERVICE_REQUESTS: '/admin/servicerequests',
    SERVICE_REQUEST_DETAIL: (id: string | number) => `/admin/servicerequests/${id}`,
    QUOTATIONS: '/admin/quotations',
    QUOTATION_NEW: '/admin/quotations/new',
    QUOTATION_NEW_CUSTOM: '/admin/quotations/new-custom',
    QUOTATION_DETAIL: (id: string | number) => `/admin/quotations/${id}`,
    QUOTATION_EDIT: (id: string | number) => `/admin/quotations/${id}/edit`,
    INVOICES: '/admin/invoices',
    INVOICE_DETAIL: (id: string | number) => `/admin/invoices/${id}`,
    FINANCIAL_OVERVIEW: '/admin/financial',
    FINANCIAL_ACCOUNTS: '/admin/financial/accounts',
    FINANCIAL_ACCOUNT_DETAIL: (id: string | number) => `/admin/financial/accounts/${id}`,
    PARTS: '/admin/parts',
    PARTS_ORDERS: '/admin/parts-orders',
    PARTS_ORDER_DETAIL: (id: string | number) => `/admin/parts-orders/${id}`,
    STAFF: '/admin/staff',
    CUSTOMERS: '/admin/customers',
    COMPANIES: '/admin/companies',
    EQUIPMENT: '/admin/equipment',
    SETTINGS: '/admin/settings',
    SESSIONS: '/admin/sessions',
    AUDIT_LOGS: '/admin/auditlogs',
  },
  TECH: {
    ROOT: '/tech',
    JOBS: '/tech/jobs',
    JOB_NEW: '/tech/jobs/new',
    JOB_DETAIL: (id: string | number) => `/tech/jobs/${id}`,
    QUICK_FIX: '/tech/quick-fix',
    QUOTATIONS: '/tech/quotations',
    QUOTATION_NEW: '/tech/quotations/new',
    QUOTATION_DETAIL: (id: string | number) => `/tech/quotations/${id}`,
    INVOICES: '/tech/invoices',
    INVOICE_DETAIL: (id: string | number) => `/tech/invoices/${id}`,
    PARTS: '/tech/parts',
  },
  ERRORS: {
    FORBIDDEN: '/403',
    SERVER_ERROR: '/500',
    NOT_FOUND: '/404',
  },
} as const;

/**
 * Returns the safe destination for a user based on their authentication state and role.
 */
export function getSafeHomeRoute(role?: string | null, isAuthenticated?: boolean): string {
  if (!isAuthenticated) return ROUTES.AUTH.LOGIN;
  if (role === 'Admin') return ROUTES.ADMIN.DASHBOARD;
  if (role === 'Technician') return ROUTES.TECH.JOBS;
  return ROUTES.AUTH.LOGIN;
}

/**
 * Returns the label and route for error page return buttons.
 */
export function getSafeErrorAction(role?: string | null, isAuthenticated?: boolean): { label: string; path: string } {
  if (!isAuthenticated) {
    return { label: 'Sign In to Account', path: ROUTES.AUTH.LOGIN };
  }
  if (role === 'Admin') {
    return { label: 'Return to Admin Dashboard', path: ROUTES.ADMIN.DASHBOARD };
  }
  if (role === 'Technician') {
    return { label: 'Return to Assigned Jobs', path: ROUTES.TECH.JOBS };
  }
  return { label: 'Return to Home', path: ROUTES.PUBLIC.HOME };
}
