using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Invoice
{
    public long Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public long QuotationId { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Issued;
    public string PaymentTerms { get; set; } = "Net 30 Days";
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public decimal GrandTotal { get; set; } = 0.00m;
    public decimal AmountPaid { get; set; } = 0.00m;
    public decimal BalanceDue { get; set; } = 0.00m;
    public DateTime IssuedAt { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; } = DateTime.UtcNow.AddDays(30);

    // Permanent Financial Snapshot Properties (copied from Quotation upon generation)
    public int WarrantyDuration { get; set; } = 90;
    public string WarrantyUnit { get; set; } = "Days";
    public string WarrantyDescription { get; set; } = "Commercial warranty on OEM spare parts & workmanship";
    public string? ScopeSummary { get; set; }
    public string? Notes { get; set; }

    // Relational Signatory References
    public long? PreparedByStaffId { get; set; }
    public long? ReviewedByStaffId { get; set; }
    public long? ApprovedByStaffId { get; set; }

    // Optional Bank Remittance Overrides
    public bool HasBankOverride { get; set; } = false;
    public string? OverrideBankName { get; set; }
    public string? OverrideBankAccountName { get; set; }
    public string? OverrideIban { get; set; }
    public string? OverrideSwiftCode { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Quotation Quotation { get; set; } = null!;
    public StaffMember? PreparedByStaff { get; set; }
    public StaffMember? ReviewedByStaff { get; set; }
    public StaffMember? ApprovedByStaff { get; set; }
    public ICollection<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
    public ICollection<InvoicePayment> Payments { get; set; } = new List<InvoicePayment>();
}
