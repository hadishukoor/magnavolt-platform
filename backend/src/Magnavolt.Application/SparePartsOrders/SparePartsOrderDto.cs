namespace Magnavolt.Application.SparePartsOrders;

public class SparePartsOrderDto
{
    public long Id { get; set; }
    public string OrderReference { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public string Source { get; set; } = "Public Website";
    public string CustomerName { get; set; } = string.Empty;
    public string? CompanyName { get; set; }
    public string CustomerPhone { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string DeliveryAddress { get; set; } = string.Empty;
    public string City { get; set; } = "Dubai";
    public string Status { get; set; } = "New";
    public string PaymentStatus { get; set; } = "Pending";
    public decimal TotalAmount { get; set; }
    public decimal AmountReceived { get; set; }
    public decimal BalanceDue { get; set; }
    public int ItemCount { get; set; }
}
