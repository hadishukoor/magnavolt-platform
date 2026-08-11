export interface DashboardSummaryDto {
  totalServiceRequests: number;
  openServiceRequests: number;
  completedServiceRequests: number;

  totalQuotations: number;
  pendingQuotations: number;
  approvedQuotations: number;

  totalInvoices: number;
  paidInvoicesCount: number;
  partiallyPaidInvoicesCount: number;
  unpaidInvoicesCount: number;
  totalInvoicedAed: number;
  totalReceivedAed: number;
  totalOutstandingAed: number;

  // Backward compatibility fields
  paidInvoices?: number;
  outstandingInvoices?: number;
  totalRevenuePaidAED?: number;
  outstandingAmountAED?: number;

  // Spare Parts Financial Overview
  totalSparePartsOrders: number;
  paidPartsOrdersCount: number;
  partiallyPaidPartsOrdersCount: number;
  unpaidPartsOrdersCount: number;
  totalPartsOrderedAed: number;
  totalPartsReceivedAed: number;
  totalPartsOutstandingAed: number;

  // Consolidated Financial Summary
  totalConsolidatedReceivedAed?: number;
  totalConsolidatedOutstandingAed?: number;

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
