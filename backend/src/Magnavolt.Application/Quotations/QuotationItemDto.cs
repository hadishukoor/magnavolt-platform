namespace Magnavolt.Application.Quotations;

public record QuotationItemDto(
    long Id,
    long? PartId,
    string ItemDescription,
    int Quantity,
    decimal UnitPriceAed,
    decimal LineTotalAed
);
