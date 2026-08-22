using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Part
{
    public long Id { get; set; }
    public string PartNumber { get; set; } = string.Empty;
    public string PartName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int StockQuantity { get; set; } = 0;
    public int MinimumStockQuantity { get; set; } = 5;
    public decimal DefaultSellingPrice { get; set; } = 0.00m;
    public PartStockStatus StockStatus { get; set; } = PartStockStatus.InStock;
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ICollection<QuotationItem> QuotationItems { get; set; } = new List<QuotationItem>();
    public ICollection<InvoiceItem> InvoiceItems { get; set; } = new List<InvoiceItem>();
    public ICollection<ServiceRequestPart> ServiceRequestParts { get; set; } = new List<ServiceRequestPart>();
    public ICollection<StockMovement> StockMovements { get; set; } = new List<StockMovement>();
}
