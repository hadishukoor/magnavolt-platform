namespace Magnavolt.Application.Parts;

public record BulkCreatePartItemDto(
    int RowNumber,
    string PartNumber,
    string PartName,
    string Category,
    string? Description,
    int StockQuantity,
    int MinimumStockQuantity,
    decimal DefaultSellingPriceAed,
    string? ImageUrl = null
);
