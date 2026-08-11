namespace Magnavolt.Application.Dashboard;

public class DashboardSummaryDto
{
    // Service Requests Metrics
    public int TotalServiceRequests { get; set; }
    public int OpenServiceRequests { get; set; }
    public int CompletedServiceRequests { get; set; }

    // Quotations Metrics
    public int TotalQuotations { get; set; }
    public int PendingQuotations { get; set; }
    public int ApprovedQuotations { get; set; }

    // Service Invoices Financial Overview
    public int TotalInvoices { get; set; }
    public int PaidInvoicesCount { get; set; }
    public int PartiallyPaidInvoicesCount { get; set; }
    public int UnpaidInvoicesCount { get; set; }
    public decimal TotalInvoicedAed { get; set; }
    public decimal TotalReceivedAed { get; set; }
    public decimal TotalOutstandingAed { get; set; }

    // Backward-compatibility aliases
    public int PaidInvoices => PaidInvoicesCount;
    public int OutstandingInvoices => UnpaidInvoicesCount;
    public decimal TotalRevenuePaidAED => TotalReceivedAed;
    public decimal OutstandingAmountAED => TotalOutstandingAed;

    // Spare Parts Financial Overview
    public int TotalSparePartsOrders { get; set; }
    public decimal TotalPartsOrderedAed { get; set; }
    public decimal TotalPartsReceivedAed { get; set; }
    public decimal TotalPartsOutstandingAed { get; set; }

    // Resources & Inventory Metrics
    public int TotalSpareParts { get; set; }
    public int LowStockSpareParts { get; set; }
    public int ActiveStaff { get; set; }
    public int ActiveStaffCount => ActiveStaff;
}
