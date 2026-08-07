export interface DashboardSummaryDto {
  totalServiceRequests: number;
  openServiceRequests: number;
  completedServiceRequests: number;
  pendingQuotations: number;
  approvedQuotations: number;
  totalInvoices: number;
  paidInvoices: number;
  outstandingInvoices: number;
  totalRevenuePaidAED: number;
  outstandingAmountAED: number;
  totalSpareParts: number;
  activeStaffCount: number;
}

export interface LowStockPartDto {
  partId: number;
  partName: string;
  partNumber: string;
  minimumStockQuantity: number;
  currentStockQuantity: number;
  stockStatus: string;
  suggestedReorderQuantity: number;
  defaultSellingPrice?: number;
}

export interface DashboardActivityDto {
  id: number;
  action: string;
  entityType: string;
  entityId: string;
  performedBy: string;
  timestamp: string;
  details?: string;
}
