namespace Magnavolt.Application.Dashboard;

public class DashboardSummaryDto
{
    // 1. Service Requests & Jobs Metrics
    public int TotalServiceRequests { get; set; }
    public int OpenServiceRequests { get; set; }
    public int CompletedServiceRequests { get; set; }

    // 2. Quotations Metrics (Pipeline proposals — NOT financial revenue)
    public int TotalQuotations { get; set; }
    public int PendingQuotations { get; set; }
    public int ApprovedQuotations { get; set; }
    public int RejectedQuotations { get; set; }

    // 3. Service Invoices Financial Overview (Excludes Draft & Cancelled)
    public int TotalInvoices { get; set; }
    public int PaidInvoicesCount { get; set; }
    public int PartiallyPaidInvoicesCount { get; set; }
    public int UnpaidInvoicesCount { get; set; }
    public int DraftInvoicesCount { get; set; }
    public decimal TotalInvoicedAed { get; set; }
    public decimal TotalReceivedAed { get; set; }
    public decimal TotalOutstandingAed { get; set; }

    // 4. Spare Parts Orders Financial Overview (Excludes Cancelled)
    public int TotalSparePartsOrders { get; set; }
    public int PaidPartsOrdersCount { get; set; }
    public int PartiallyPaidPartsOrdersCount { get; set; }
    public int UnpaidPartsOrdersCount { get; set; }
    public decimal TotalPartsOrderedAed { get; set; }
    public decimal TotalPartsReceivedAed { get; set; }
    public decimal TotalPartsOutstandingAed { get; set; }

    // 5. Consolidated Financial Summary (Authoritative Server-Side Aggregation)
    public decimal TotalConsolidatedInvoicedAed => TotalInvoicedAed + TotalPartsOrderedAed;
    public decimal TotalConsolidatedReceivedAed => TotalReceivedAed + TotalPartsReceivedAed;
    public decimal TotalConsolidatedOutstandingAed => TotalOutstandingAed + TotalPartsOutstandingAed;
    public int TotalConsolidatedPaidCount => PaidInvoicesCount + PaidPartsOrdersCount;
    public int TotalConsolidatedPartiallyPaidCount => PartiallyPaidInvoicesCount + PartiallyPaidPartsOrdersCount;
    public int TotalConsolidatedUnpaidCount => UnpaidInvoicesCount + UnpaidPartsOrdersCount;

    // Backward-compatibility aliases
    public int PaidInvoices => PaidInvoicesCount;
    public int OutstandingInvoices => UnpaidInvoicesCount;
    public decimal TotalRevenuePaidAED => TotalReceivedAed;
    public decimal OutstandingAmountAED => TotalOutstandingAed;

    // 6. Resources & Inventory Metrics
    public int TotalSpareParts { get; set; }
    public int LowStockSpareParts { get; set; }
    public int ActiveStaff { get; set; }
    public int ActiveStaffCount => ActiveStaff;
}
