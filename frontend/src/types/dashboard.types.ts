export interface DashboardSummaryDto {
  // Service Requests & Jobs Metrics
  totalServiceRequests: number;
  openServiceRequests: number;
  completedServiceRequests: number;

  // Quotations Metrics (Pipeline only — NOT included in financial totals)
  totalQuotations: number;
  pendingQuotations: number;
  approvedQuotations: number;
  rejectedQuotations?: number;

  // Service Invoices Financial Overview (Excludes Draft & Cancelled)
  totalInvoices: number;
  paidInvoicesCount: number;
  partiallyPaidInvoicesCount: number;
  unpaidInvoicesCount: number;
  draftInvoicesCount?: number;
  totalInvoicedAed: number;
  totalReceivedAed: number;
  totalOutstandingAed: number;

  // Backward compatibility fields
  paidInvoices?: number;
  outstandingInvoices?: number;
  totalRevenuePaidAED?: number;
  outstandingAmountAED?: number;

  // Spare Parts Orders Financial Overview (Excludes Cancelled)
  totalSparePartsOrders: number;
  paidPartsOrdersCount: number;
  partiallyPaidPartsOrdersCount: number;
  unpaidPartsOrdersCount: number;
  totalPartsOrderedAed: number;
  totalPartsReceivedAed: number;
  totalPartsOutstandingAed: number;

  // Consolidated Financial Summary (Authoritative Server-Side Aggregation)
  totalConsolidatedInvoicedAed?: number;
  totalConsolidatedReceivedAed?: number;
  totalConsolidatedOutstandingAed?: number;
  totalConsolidatedPaidCount?: number;
  totalConsolidatedPartiallyPaidCount?: number;
  totalConsolidatedUnpaidCount?: number;

  // Resources & Inventory Metrics
  totalSpareParts: number;
  lowStockSpareParts: number;
  activeStaff: number;
  activeStaffCount?: number;
}

export interface LowStockPartDto {
  partId: number;
  partName: string;
  partNumber: string;
  minimumStockQuantity: number;
  currentStockQuantity: number;
  currentStock?: number;
  minimumStock?: number;
  stockStatus: string;
  suggestedReorderQuantity: number;
  defaultSellingPrice?: number;
}

export interface DashboardActivityDto {
  id: number;
  entityName?: string;
  entityType?: string;
  entityId: number | string;
  actionText?: string;
  action?: string;
  performedByUsername?: string;
  performedByRole?: string;
  performedBy?: string;
  createdAt?: string;
  timestamp?: string;
  details?: string;
}
