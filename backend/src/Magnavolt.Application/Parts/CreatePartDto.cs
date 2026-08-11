namespace Magnavolt.Application.Parts;

public record CreatePartDto(
    string PartNumber,
    string PartName,
    string Category,
    string? Description,
    int StockQuantity,
    int MinimumStockQuantity = 5,
    decimal DefaultSellingPriceAed = 0.00m,
    string? ImageUrl = null,
    bool IsActive = true
);
