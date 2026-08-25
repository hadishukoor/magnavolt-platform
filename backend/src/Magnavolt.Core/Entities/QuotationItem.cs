namespace Magnavolt.Core.Entities;

public class QuotationItem
{
    public long Id { get; set; }
    public long QuotationId { get; set; }
    public long? PartId { get; set; }
    public string? ItemName { get; set; }
    public string ItemDescription { get; set; } = string.Empty;
    public string? Brand { get; set; }
    public string? Model { get; set; }
    public string Unit { get; set; } = "PCS";
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; } = 0.00m;
    public decimal DiscountAmount { get; set; } = 0.00m;
    public decimal TotalPrice { get; set; } = 0.00m;
    public int SortOrder { get; set; } = 0;

    // Navigation Properties
    public Quotation Quotation { get; set; } = null!;
    public Part? Part { get; set; }
}
