using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class DebitNote
{
    public long Id { get; set; }
    public string DebitNoteNumber { get; set; } = string.Empty;
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public long? InvoiceId { get; set; }
    public DateTime DebitNoteDate { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; } = DateTime.UtcNow.AddDays(30);
    public DebitNoteStatus Status { get; set; } = DebitNoteStatus.Issued;
    public string Reason { get; set; } = string.Empty;
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public bool IsVatApplied { get; set; } = false;
    public decimal VatRate { get; set; } = 5.00m;
    public decimal VatAmount { get; set; } = 0.00m;
    public decimal TotalAmount { get; set; } = 0.00m;
    public decimal AmountPaid { get; set; } = 0.00m;
    public decimal BalanceDue { get; set; } = 0.00m;

    // Snapshot references
    public string? CustomerNameSnapshot { get; set; }
    public string? CompanyNameSnapshot { get; set; }
    public string? CustomerTrnSnapshot { get; set; }
    public string? Notes { get; set; }

    public long? CreatedByUserId { get; set; }
    public string? CreatedByName { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
    public Invoice? Invoice { get; set; }
    public ICollection<DebitNoteItem> Items { get; set; } = new List<DebitNoteItem>();
}
