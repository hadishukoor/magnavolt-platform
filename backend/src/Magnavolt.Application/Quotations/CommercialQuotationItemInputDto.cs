namespace Magnavolt.Application.Quotations;

public record CommercialQuotationItemInputDto(
    long? PartId = null,
    string? ItemName = null,
    string ItemDescription = "",
    string? Brand = null,
    string? Model = null,
    string Unit = "PCS",
    int Quantity = 1,
    decimal UnitPriceAed = 0.00m,
    decimal DiscountAmountAed = 0.00m,
    string ItemType = "Product",
    int SortOrder = 0
);
