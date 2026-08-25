namespace Magnavolt.Application.Quotations;

public record QuotationItemDto(
    long Id,
    long? PartId,
    string ItemDescription,
    int? Quantity,
    decimal? UnitPriceAed,
    decimal LineTotalAed,
    string ItemType = "Part",
    decimal? ChargeAmountAed = null,
    string? ItemName = null,
    string? Brand = null,
    string? Model = null,
    string Unit = "PCS",
    decimal DiscountAmountAed = 0.00m,
    int SortOrder = 0
);
