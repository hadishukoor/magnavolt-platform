using Magnavolt.Core.Enums;

namespace Magnavolt.Application.Parts;

public record PartDto(
    long Id,
    string PartNumber,
    string PartName,
    string Category,
    string? Description,
    int StockQuantity,
    int MinimumStockQuantity,
    decimal DefaultSellingPriceAed,
    PartStockStatus StockStatus,
    string? ImageUrl,
    bool IsActive,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
