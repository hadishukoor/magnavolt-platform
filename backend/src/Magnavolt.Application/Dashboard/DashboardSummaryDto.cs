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

    // Invoices Metrics
    public int TotalInvoices { get; set; }
    public int PaidInvoices { get; set; }
    public int OutstandingInvoices { get; set; }

    // Financial Totals (AED)
    public decimal TotalRevenuePaidAed { get; set; }
    public decimal TotalOutstandingAed { get; set; }

    // Resources & Inventory Metrics
    public int TotalSpareParts { get; set; }
    public int LowStockSpareParts { get; set; }
    public int ActiveStaff { get; set; }
}
