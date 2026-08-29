using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class CreditNote
{
    public long Id { get; set; }
    public string CreditNoteNumber { get; set; } = string.Empty;
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public long? InvoiceId { get; set; }
    public DateTime CreditNoteDate { get; set; } = DateTime.UtcNow;
    public CreditNoteStatus Status { get; set; } = CreditNoteStatus.Approved;
    public string Reason { get; set; } = string.Empty;
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public bool IsVatApplied { get; set; } = false;
    public decimal VatRate { get; set; } = 5.00m;
    public decimal VatAmount { get; set; } = 0.00m;
    public decimal TotalAmount { get; set; } = 0.00m;
    public decimal AllocatedAmount { get; set; } = 0.00m;
    public decimal RemainingBalance { get; set; } = 0.00m;

    // Snapshot references
    public string? CustomerNameSnapshot { get; set; }
    public string? CompanyNameSnapshot { get; set; }
    public string? CustomerTrnSnapshot { get; set; }
    public string? Notes { get; set; }

    public long? CreatedByUserId { get; set; }
    public string? CreatedByName { get; set; }
    public long? ApprovedByUserId { get; set; }
    public string? ApprovedByName { get; set; }
    public DateTime? ApprovedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
    public Invoice? Invoice { get; set; }
    public ICollection<CreditNoteItem> Items { get; set; } = new List<CreditNoteItem>();
    public ICollection<PaymentAllocation> Allocations { get; set; } = new List<PaymentAllocation>();
}
