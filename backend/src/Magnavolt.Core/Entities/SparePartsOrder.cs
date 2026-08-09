using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class SparePartsOrder
{
    public long Id { get; set; }
    public string OrderReference { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string Source { get; set; } = "Public Website";

    // Customer & Company Association
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string? CompanyName { get; set; }

    // Delivery Details
    public string DeliveryAddress { get; set; } = string.Empty;
    public string City { get; set; } = "Dubai";
    public string? DeliveryArea { get; set; }
    public string? DeliveryNotes { get; set; }

    // Order Lifecycle & Payment Status
    public SparePartsOrderStatus Status { get; set; } = SparePartsOrderStatus.New;
    public SparePartsPaymentStatus PaymentStatus { get; set; } = SparePartsPaymentStatus.Pending;

    // Financial Totals (AED)
    public decimal Subtotal { get; set; } = 0.00m;
    public decimal DiscountAmount { get; set; } = 0.00m;
    public decimal TotalAmount { get; set; } = 0.00m;
    public decimal AmountReceived { get; set; } = 0.00m;
    public decimal BalanceDue { get; set; } = 0.00m;

    public string? AdminNotes { get; set; }

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
    public ICollection<SparePartsOrderItem> Items { get; set; } = new List<SparePartsOrderItem>();
    public ICollection<SparePartsOrderPayment> Payments { get; set; } = new List<SparePartsOrderPayment>();
}
