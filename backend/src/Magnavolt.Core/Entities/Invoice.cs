using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Invoice
{
    public long Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public long? QuotationId { get; set; }
    public long? ServiceRequestId { get; set; }
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public InvoiceType InvoiceType { get; set; } = InvoiceType.Standard;
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Issued;
    public string PaymentTerms { get; set; } = string.Empty;
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public decimal DiscountAmount { get; set; } = 0.00m;
    public decimal TaxableSubtotal { get; set; } = 0.00m;
    public bool IsVatApplied { get; set; } = false;
    public decimal VatRate { get; set; } = 5.00m;
    public decimal VatAmount { get; set; } = 0.00m;
    public decimal GrandTotal { get; set; } = 0.00m;
    public decimal AmountPaid { get; set; } = 0.00m;
    public decimal BalanceDue { get; set; } = 0.00m;
    public DateTime IssuedAt { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; } = DateTime.UtcNow.AddDays(30);
    public DateTime? FinalizedAt { get; set; }

    // Dynamic Authenticated Actor & Signatory Tracking
    public long? CreatedByUserId { get; set; }
    public string? CreatedByName { get; set; }
    public long? IssuedByUserId { get; set; }
    public string? IssuedByName { get; set; }
    public long? ApprovedByUserId { get; set; }
    public string? ApprovedByName { get; set; }
    public DateTime? ApprovedAt { get; set; }

    // Historical Authorized Signatory Snapshot from Company Settings / Quotation
    public string? SignatoryName { get; set; }
    public string? SignatoryDesignation { get; set; }

    // Service Request & Customer Snapshot
    public string? CustomerNameSnapshot { get; set; }
    public string? CompanyNameSnapshot { get; set; }
    public string? PhoneSnapshot { get; set; }
    public string? ServiceAddressSnapshot { get; set; }
    public string? EquipmentSummarySnapshot { get; set; }
    public string? TechnicianNameSnapshot { get; set; }

    // Permanent Financial Snapshot Properties (copied from Quotation upon generation)
    public int WarrantyDuration { get; set; } = 0;
    public string WarrantyUnit { get; set; } = string.Empty;
    public string WarrantyDescription { get; set; } = string.Empty;
    public string ScopeSummary { get; set; } = string.Empty;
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
    public Quotation? Quotation { get; set; }
    public ServiceRequest? ServiceRequest { get; set; }
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
    public StaffMember? PreparedByStaff { get; set; }
    public StaffMember? ReviewedByStaff { get; set; }
    public StaffMember? ApprovedByStaff { get; set; }
    public ICollection<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
    public ICollection<InvoicePayment> Payments { get; set; } = new List<InvoicePayment>();
    public ICollection<CreditNote> CreditNotes { get; set; } = new List<CreditNote>();
    public ICollection<DebitNote> DebitNotes { get; set; } = new List<DebitNote>();
    public ICollection<FinancialWriteOff> WriteOffs { get; set; } = new List<FinancialWriteOff>();
    public ICollection<PaymentAllocation> Allocations { get; set; } = new List<PaymentAllocation>();
}
