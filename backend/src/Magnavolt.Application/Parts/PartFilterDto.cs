using Magnavolt.Core.Enums;

namespace Magnavolt.Application.Parts;

public record PartFilterDto(
    string? Category = null,
    string? SearchTerm = null,
    PartStockStatus? StockStatus = null,
    bool IsActiveOnly = true
);
