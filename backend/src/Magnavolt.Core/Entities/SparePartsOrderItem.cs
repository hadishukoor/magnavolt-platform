namespace Magnavolt.Core.Entities;

public class SparePartsOrderItem
{
    public long Id { get; set; }
    public long SparePartsOrderId { get; set; }
    public long PartId { get; set; }

    // Snapshot fields to preserve commercial historical integrity
    public string PartName { get; set; } = string.Empty;
    public string PartNumber { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; } = 0.00m;
    public decimal LineTotal { get; set; } = 0.00m;

    public string? TechnicalSpecifications { get; set; }

    // Navigation Properties
    public SparePartsOrder? Order { get; set; }
    public Part? Part { get; set; }
}
