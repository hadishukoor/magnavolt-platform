using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Quotation
{
    public long Id { get; set; }
    public string QuotationNumber { get; set; } = string.Empty;
    public QuotationType QuotationType { get; set; } = QuotationType.Service;
    public long? ServiceRequestId { get; set; }
    public long? CustomerId { get; set; }
    public long? ParentQuotationId { get; set; }
    public QuotationStatus Status { get; set; } = QuotationStatus.Draft;
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public decimal DiscountAmount { get; set; } = 0.00m;
    public decimal AdditionalCharges { get; set; } = 0.00m;
    public string? AdditionalChargesDescription { get; set; }
    public decimal TaxableSubtotal { get; set; } = 0.00m;
    public bool IsVatApplied { get; set; } = false;
    public decimal VatRate { get; set; } = 5.00m;
    public decimal VatAmount { get; set; } = 0.00m;
    public decimal GrandTotal { get; set; } = 0.00m;
    public DateTime ValidUntil { get; set; } = DateTime.UtcNow.AddDays(30);

    // Standalone Commercial Project References
    public string? ProjectName { get; set; }
    public string? CustomerReference { get; set; }
    public string? AttentionTo { get; set; }

    // Dynamic Commercial, Delivery & Warranty Properties
    public string PaymentTerms { get; set; } = string.Empty;
    public string? DeliveryTerms { get; set; }
    public string? DeliveryTimeline { get; set; }
    public string? InstallationScope { get; set; }
    public string? Exclusions { get; set; }
    public string? GeneralTerms { get; set; }
    public int WarrantyDuration { get; set; } = 0;
    public string WarrantyUnit { get; set; } = string.Empty;
    public string WarrantyDescription { get; set; } = string.Empty;
    public string ScopeSummary { get; set; } = string.Empty;
    public string? Notes { get; set; }

    // Dynamic Authenticated Actor & Approver Tracking
    public long? CreatedByUserId { get; set; }
    public string? CreatedByName { get; set; }
    public long? ApprovedByUserId { get; set; }
    public string? ApprovedByName { get; set; }
    public DateTime? ApprovedAt { get; set; }

    // Historical Authorized Signatory Snapshot from Company Settings
    public string? SignatoryName { get; set; }
    public string? SignatoryDesignation { get; set; }

    // Service Request & Customer Data Snapshot
    public string? CustomerNameSnapshot { get; set; }
    public string? CompanyNameSnapshot { get; set; }
    public string? PhoneSnapshot { get; set; }
    public string? CustomerEmailSnapshot { get; set; }
    public string? CustomerTrnSnapshot { get; set; }
    public string? ServiceAddressSnapshot { get; set; }
    public string? EquipmentSummarySnapshot { get; set; }
    public string? TechnicianNameSnapshot { get; set; }
    public string? DiagnosticFindingsSnapshot { get; set; }
    public string? RecommendedScopeSnapshot { get; set; }

    // Relational Signatory References
    public long? PreparedByStaffId { get; set; }
    public long? ReviewedByStaffId { get; set; }
    public long? ApprovedByStaffId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ServiceRequest? ServiceRequest { get; set; }
    public Customer? Customer { get; set; }
    public Quotation? ParentQuotation { get; set; }
    public StaffMember? PreparedByStaff { get; set; }
    public StaffMember? ReviewedByStaff { get; set; }
    public StaffMember? ApprovedByStaff { get; set; }
    public ICollection<Quotation> ChildRevisions { get; set; } = new List<Quotation>();
    public ICollection<QuotationItem> Items { get; set; } = new List<QuotationItem>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}
