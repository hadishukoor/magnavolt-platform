namespace Magnavolt.Application.Invoices;

public record InvoiceItemInputDto(
    long? PartId = null,
    string ItemDescription = "",
    int? Quantity = null,
    decimal? UnitPrice = null,
    decimal? ChargeAmountAed = null,
    string ItemType = "Part"
);
