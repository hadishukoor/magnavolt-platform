namespace Magnavolt.Application.Invoices;

public record InvoiceItemDto(
    long Id,
    string ItemDescription,
    int? Quantity,
    decimal? UnitPriceAed,
    decimal LineTotalAed,
    long? PartId = null,
    string ItemType = "Part",
    decimal? ChargeAmountAed = null
);
