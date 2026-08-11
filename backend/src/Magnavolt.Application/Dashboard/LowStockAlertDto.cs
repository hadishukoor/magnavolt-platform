namespace Magnavolt.Application.Dashboard;

public class LowStockAlertDto
{
    public long PartId { get; set; }
    public string PartNumber { get; set; } = string.Empty;
    public string PartName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int CurrentStock { get; set; }
    public int MinimumStock { get; set; }
    public string StockStatus { get; set; } = string.Empty;
    public int SuggestedReorderQuantity { get; set; }

    // Alias properties for frontend compatibility
    public int CurrentStockQuantity => CurrentStock;
    public int MinimumStockQuantity => MinimumStock;
}
