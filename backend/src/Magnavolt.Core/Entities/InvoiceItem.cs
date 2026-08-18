namespace Magnavolt.Core.Entities;

public class InvoiceItem
{
    public long Id { get; set; }
    public long InvoiceId { get; set; }
    public long? PartId { get; set; }
    public string ItemDescription { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; } = 0.00m;
    public decimal TotalPrice { get; set; } = 0.00m;

    // Navigation Properties
    public Invoice Invoice { get; set; } = null!;
    public Part? Part { get; set; }
}
