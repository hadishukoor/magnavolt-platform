namespace Magnavolt.Application.Parts;

public record UpdatePartDto(
    string PartName,
    string Category,
    string? Description,
    int StockQuantity,
    int MinimumStockQuantity = 5,
    decimal DefaultSellingPriceAed = 0.00m,
    string? ImageUrl = null,
    bool IsActive = true
);
