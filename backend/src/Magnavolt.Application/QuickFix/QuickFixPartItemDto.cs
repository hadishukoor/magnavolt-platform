namespace Magnavolt.Application.QuickFix;

public record QuickFixPartItemDto(
    long? PartId,
    string ItemDescription,
    int Quantity,
    decimal UnitPrice
);
