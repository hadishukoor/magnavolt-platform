namespace Magnavolt.Application.Quotations;

public record CreateQuotationItemDto(
    long? PartId,
    string ItemDescription,
    int Quantity,
    decimal UnitPriceAed
);
