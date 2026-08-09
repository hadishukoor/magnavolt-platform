namespace Magnavolt.Application.SparePartsOrders;

public class SparePartsOrderDetailDto
{
    public long Id { get; set; }
    public string OrderReference { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public string Source { get; set; } = "Public Website";

    // Customer & Company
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

    // Statuses
    public string Status { get; set; } = "New";
    public string PaymentStatus { get; set; } = "Pending";

    // Financial Breakdown (AED)
    public decimal Subtotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal AmountReceived { get; set; }
    public decimal BalanceDue { get; set; }

    public string? AdminNotes { get; set; }

    // Admin Pre-filled WhatsApp Link Action Text
    public string AdminWhatsAppNotificationUrl { get; set; } = string.Empty;

    // Items & Payment History
    public List<SparePartsOrderItemDto> Items { get; set; } = new();
    public List<SparePartsOrderPaymentDto> Payments { get; set; } = new();
}

public class SparePartsOrderItemDto
{
    public long Id { get; set; }
    public long PartId { get; set; }
    public string PartName { get; set; } = string.Empty;
    public string PartNumber { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
    public string? TechnicalSpecifications { get; set; }
}

public class SparePartsOrderPaymentDto
{
    public long Id { get; set; }
    public decimal Amount { get; set; }
    public DateTime PaymentDate { get; set; }
    public string PaymentMethod { get; set; } = "Bank Transfer";
    public string? PaymentReference { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
}
