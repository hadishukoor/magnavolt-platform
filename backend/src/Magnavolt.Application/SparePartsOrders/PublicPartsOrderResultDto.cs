namespace Magnavolt.Application.SparePartsOrders;

public class PublicPartsOrderResultDto
{
    public string OrderReference { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public string Status { get; set; } = "New";
    public string PaymentStatus { get; set; } = "Pending";
    public string PartName { get; set; } = string.Empty;
    public string PartNumber { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalAmount { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string DeliveryAddress { get; set; } = string.Empty;
    public string City { get; set; } = "Dubai";
    public string Message { get; set; } = "ORDER RECEIVED. Thank you. Your spare parts order has been received. Our team will review your request and contact you regarding confirmation, pricing, payment, and delivery.";
}
