namespace Magnavolt.Application.Public;

public class PartPublicDto
{
    public long Id { get; set; }
    public string PartNumber { get; set; } = string.Empty;
    public string PartName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal DefaultSellingPriceAed { get; set; }
    public string StockStatus { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = "/images/website/parts/generic-technical-part.svg";
    public bool IsFeatured { get; set; } = false;
}
