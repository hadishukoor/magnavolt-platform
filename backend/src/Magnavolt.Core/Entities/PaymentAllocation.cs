namespace Magnavolt.Core.Entities;

public class PaymentAllocation
{
    public long Id { get; set; }
    public long? CustomerAdvancePaymentId { get; set; }
    public long? InvoicePaymentId { get; set; }
    public long? CreditNoteId { get; set; }
    public long InvoiceId { get; set; }
    public decimal AllocatedAmount { get; set; } = 0.00m;
    public DateTime AllocatedAt { get; set; } = DateTime.UtcNow;
    public long? AllocatedByUserId { get; set; }
    public string? AllocatedByName { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public CustomerAdvancePayment? CustomerAdvancePayment { get; set; }
    public InvoicePayment? InvoicePayment { get; set; }
    public CreditNote? CreditNote { get; set; }
    public Invoice Invoice { get; set; } = null!;
}
