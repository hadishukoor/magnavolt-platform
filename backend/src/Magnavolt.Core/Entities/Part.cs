using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Part
{
    public long Id { get; set; }
    public string PartNumber { get; set; } = string.Empty;
    public string PartName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal PriceAed { get; set; } = 0.00m;
    public PartStockStatus StockStatus { get; set; } = PartStockStatus.InStock;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ICollection<QuotationItem> QuotationItems { get; set; } = new List<QuotationItem>();
}
