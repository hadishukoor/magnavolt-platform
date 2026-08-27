namespace Magnavolt.Application.Quotations;

public record CreateQuotationItemDto(
    long? PartId = null,
    string ItemDescription = "",
    int? Quantity = null,
    decimal? UnitPriceAed = null,
    decimal? ChargeAmountAed = null,
    string ItemType = "Part",
    string? ItemName = null,
    string? Brand = null,
    string? Model = null,
    string? Unit = null
);
