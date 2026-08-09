namespace Magnavolt.Core.Entities;

public class SparePartsOrderPayment
{
    public long Id { get; set; }
    public long SparePartsOrderId { get; set; }
    public decimal Amount { get; set; } = 0.00m;
    public DateTime PaymentDate { get; set; } = DateTime.UtcNow;
    public string PaymentMethod { get; set; } = "Bank Transfer";
    public string? PaymentReference { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public SparePartsOrder? Order { get; set; }
}
