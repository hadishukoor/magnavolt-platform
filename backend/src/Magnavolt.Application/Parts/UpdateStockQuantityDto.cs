namespace Magnavolt.Application.Parts;

public record UpdateStockQuantityDto(
    int StockQuantity,
    string Reason,
    string? Notes = null
);
