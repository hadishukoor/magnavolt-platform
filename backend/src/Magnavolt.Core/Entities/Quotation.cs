using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Quotation
{
    public long Id { get; set; }
    public string QuotationNumber { get; set; } = string.Empty;
    public long ServiceRequestId { get; set; }
    public long? ParentQuotationId { get; set; }
    public QuotationStatus Status { get; set; } = QuotationStatus.Draft;
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public decimal GrandTotal { get; set; } = 0.00m;
    public DateTime ValidUntil { get; set; } = DateTime.UtcNow.AddDays(30);

    // Dynamic Commercial & Warranty Properties
    public string PaymentTerms { get; set; } = "Net 30 Days";
    public int WarrantyDuration { get; set; } = 90;
    public string WarrantyUnit { get; set; } = "Days";
    public string WarrantyDescription { get; set; } = "Commercial warranty on OEM spare parts & workmanship";
    public string? ScopeSummary { get; set; }
    public string? Notes { get; set; }

    // Relational Signatory References
    public long? PreparedByStaffId { get; set; }
    public long? ReviewedByStaffId { get; set; }
    public long? ApprovedByStaffId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ServiceRequest ServiceRequest { get; set; } = null!;
    public Quotation? ParentQuotation { get; set; }
    public StaffMember? PreparedByStaff { get; set; }
    public StaffMember? ReviewedByStaff { get; set; }
    public StaffMember? ApprovedByStaff { get; set; }
    public ICollection<Quotation> ChildRevisions { get; set; } = new List<Quotation>();
    public ICollection<QuotationItem> Items { get; set; } = new List<QuotationItem>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}
