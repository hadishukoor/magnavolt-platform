namespace Magnavolt.Application.Parts;

public record BulkSyncPartItemDto(
    int RowNumber,
    string PartNumber,
    string PartName,
    string Category,
    string? Description,
    int StockQuantity,
    int MinimumStockQuantity,
    decimal DefaultSellingPriceAed,
    string? ImageUrl = null,
    bool IsActive = true,
    DateTime? LastUpdatedAt = null
);
